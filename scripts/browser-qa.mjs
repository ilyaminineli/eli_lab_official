import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { access, mkdir, stat, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import {
  extname,
  isAbsolute,
  join,
  normalize,
  relative,
  resolve,
  sep,
} from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import {
  SITE_ORIGIN,
  PUBLIC_WORKS,
  getSitemapRoutes,
} from "../data/public-works.mjs";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const root = resolve(process.env.SITE_ROOT || ".");
const output = resolve(process.env.BROWSER_QA_OUTPUT || "artifacts/browser-qa");
const host = "127.0.0.1";
const port = Number(process.env.BROWSER_QA_PORT || 4179);
const localOrigin = "http://" + host + ":" + port;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
};

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(
      new URL(request.url, localOrigin).pathname,
    );
    const path = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const file = normalize(join(root, path));
    const relativePath = relative(root, file);
    if (
      relativePath.startsWith(".." + sep) ||
      relativePath === ".." ||
      isAbsolute(relativePath)
    )
      throw new Error("Path traversal");
    const info = await stat(file);
    if (!info.isFile()) throw new Error("Not a file");
    response.writeHead(200, {
      "content-type":
        types[extname(file).toLowerCase()] || "application/octet-stream",
    });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

const report = {
  productionOrigin: process.env.SITE_ORIGIN || SITE_ORIGIN,
  browser: null,
  viewports: [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ],
  checks: [],
  interactions: [],
  summary: {
    screenshots: 0,
    routes: 0,
    axeViolations: 0,
    seriousOrCriticalAxe: 0,
    brokenLinks: 0,
    failedAssets: 0,
    pageErrors: 0,
    horizontalOverflows: 0,
    canonicalFailures: 0,
  },
};

function nameFor(route, viewport) {
  const routeName = (
    route === "/" ? "home" : route.replace(/^\/+/, "")
  ).replace(/[^a-zA-Z0-9._-]+/g, "_");
  return routeName + "-" + viewport + ".png";
}

async function inspect(page, route, viewport, browser) {
  const errors = [];
  const failedRequests = [];
  const brokenLinks = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (request) => {
    if (request.url().startsWith(localOrigin))
      failedRequests.push({
        url: request.url(),
        reason: request.failure()?.errorText || "request failed",
      });
  });
  let status = null;
  let metrics = {};
  let canonical = [];
  let axe = [];
  try {
    const response = await page.goto(localOrigin + route, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    status = response?.status() ?? null;
    await page
      .waitForLoadState("networkidle", { timeout: 6000 })
      .catch(() => {});
    await page.evaluate(() => document.fonts?.ready);
    // The site's entrance animations are finite. Wait briefly for their final
    // geometry/colour state; infinite ambient animations must never block QA.
    await page.waitForTimeout(1100);
    metrics = await page.evaluate(() => {
      const overflowElements = [...document.querySelectorAll("body *")]
        .map((element) => {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return {
            tag: element.tagName.toLowerCase(),
            id: element.id || "",
            className:
              typeof element.className === "string" ? element.className : "",
            left: Math.round(rect.left * 10) / 10,
            right: Math.round(rect.right * 10) / 10,
            width: Math.round(rect.width * 10) / 10,
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
            position: style.position,
            overflowX: style.overflowX,
            whiteSpace: style.whiteSpace,
            html: element.outerHTML.slice(0, 240),
          };
        })
        .filter(
          (item) =>
            item.right > innerWidth + 2 ||
            item.left < -2 ||
            item.scrollWidth > item.clientWidth + 2,
        )
        .sort(
          (a, b) =>
            Math.max(b.right - innerWidth, -b.left) -
            Math.max(a.right - innerWidth, -a.left),
        )
        .slice(0, 15);
      return {
        title: document.title,
        textLength: document.body?.innerText?.trim().length || 0,
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        horizontalOverflow:
          document.documentElement.scrollWidth > innerWidth + 2,
        overflowElements,
        images: [...document.images].map((img) => ({
          src: img.currentSrc || img.src,
          failed: img.complete && img.naturalWidth === 0,
        })),
      };
    });
    canonical = await page
      .locator('link[rel~="canonical"]')
      .evaluateAll((nodes) => nodes.map((node) => node.href));
    const expected = new URL(route, report.productionOrigin).href;
    const anchors = await page
      .locator("a[href]")
      .evaluateAll((nodes) => nodes.map((node) => node.href));
    for (const href of [...new Set(anchors)]) {
      let target;
      try {
        target = new URL(href);
      } catch {
        continue;
      }
      if (target.origin !== localOrigin) continue;
      if (
        target.hash &&
        target.pathname === new URL(localOrigin + route).pathname
      ) {
        const exists = await page.evaluate(
          (id) => Boolean(document.getElementById(id)),
          decodeURIComponent(target.hash.slice(1)),
        );
        if (!exists)
          brokenLinks.push({ href: href, reason: "missing fragment target" });
        continue;
      }
      try {
        const check = await page.request.head(target.href, { timeout: 6000 });
        if (check.status() >= 400)
          brokenLinks.push({ href: href, status: check.status() });
      } catch (error) {
        brokenLinks.push({ href: href, reason: error.message });
      }
    }
    if (viewport === "desktop") {
      await page.addScriptTag({ path: axePath });
      axe = await page.evaluate(async () => {
        const result = await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        });
        return result.violations.map((item) => ({
          id: item.id,
          impact: item.impact,
          help: item.help,
          nodes: item.nodes.map((node) => ({
            target: node.target,
            html: node.html,
            summary: node.failureSummary,
          })),
        }));
      });
    }
    const screenshot = nameFor(route, viewport);
    await page.screenshot({
      path: join(output, screenshot),
      fullPage: true,
      animations: "disabled",
    });
    report.summary.screenshots += 1;
    const record = {
      route,
      viewport,
      status,
      metrics,
      canonical,
      canonicalPass: canonical.length === 1 && canonical[0] === expected,
      brokenLinks,
      failedRequests,
      pageErrors: errors,
      axeViolations: axe,
      screenshot,
    };
    report.checks.push(record);
    report.summary.routes += 1;
    report.summary.brokenLinks += brokenLinks.length;
    report.summary.failedAssets +=
      failedRequests.length +
      metrics.images.filter((image) => image.failed).length;
    report.summary.pageErrors += errors.length;
    report.summary.horizontalOverflows += Number(
      Boolean(metrics.horizontalOverflow),
    );
    report.summary.canonicalFailures += Number(!record.canonicalPass);
    report.summary.axeViolations += axe.length;
    report.summary.seriousOrCriticalAxe += axe.filter(
      (item) => item.impact === "serious" || item.impact === "critical",
    ).length;
  } catch (error) {
    report.checks.push({
      route,
      viewport,
      status,
      error: error.message,
      pageErrors: errors,
      failedRequests,
    });
    report.summary.routes += 1;
    report.summary.pageErrors += 1;
  }
}

async function main() {
  await mkdir(output, { recursive: true });
  await new Promise((resolveReady) => server.listen(port, host, resolveReady));
  const browser = await chromium.launch({ headless: true });
  report.browser = browser.version();
  try {
    for (const route of getSitemapRoutes()) {
      for (const viewport of report.viewports) {
        const page = await browser.newPage({
          viewport: { width: viewport.width, height: viewport.height },
        });
        await inspect(page, route, viewport.name, browser);
        await page.close();
      }
    }
    const narrowRoutes = [
      "/",
      "/html/projects/games.html",
      "/html/projects/audio.html",
      "/html/extra/art_practice.html",
    ];
    for (const route of narrowRoutes) {
      const page = await browser.newPage({
        viewport: { width: 360, height: 800 },
      });
      await inspect(page, route, "narrow-mobile", browser);
      await page.close();
    }
    const zoomRoutes = [
      "/",
      "/html/projects/all.html",
      "/html/projects/games.html",
      "/html/projects/audio.html",
      "/html/extra/art_practice.html",
      "/html/extra/brief_history.html",
    ];
    for (const route of zoomRoutes) {
      const page = await browser.newPage({
        viewport: { width: 720, height: 900 },
      });
      await inspect(page, route, "zoom-200-reflow", browser);
      await page.close();
    }

    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    await mobile.goto(localOrigin + "/", { waitUntil: "domcontentloaded" });
    await mobile.waitForSelector(".navbar-toggle");
    const toggle = mobile.locator(".navbar-toggle");
    await toggle.click();
    await mobile.waitForFunction(
      () =>
        document
          .querySelector(".navbar-toggle")
          ?.getAttribute("aria-expanded") === "true" &&
        document.querySelector(".navbar-collapse")?.classList.contains("in"),
    );
    const opened = await toggle.getAttribute("aria-expanded");
    report.interactions.push({
      name: "mobile-navigation-opens",
      passed: opened === "true",
      value: opened,
    });
    await toggle.click();
    await mobile.waitForFunction(
      () =>
        document
          .querySelector(".navbar-toggle")
          ?.getAttribute("aria-expanded") === "false" &&
        !document.querySelector(".navbar-collapse")?.classList.contains("in"),
    );
    const closed = await toggle.getAttribute("aria-expanded");
    report.interactions.push({
      name: "mobile-navigation-closes",
      passed: closed === "false",
      value: closed,
    });
    await mobile.close();

    const keyboard = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    await keyboard.goto(localOrigin + "/", { waitUntil: "domcontentloaded" });
    await keyboard.waitForSelector(".skip-link");
    await keyboard.keyboard.press("Tab");
    const skip = await keyboard.evaluate(() => ({
      className: document.activeElement?.className || "",
      href: document.activeElement?.getAttribute("href") || "",
    }));
    const skipFocused = String(skip.className).includes("skip-link");
    report.interactions.push({
      name: "skip-link-is-first-tab-stop",
      passed: skipFocused,
      active: skip,
    });
    if (skipFocused) {
      await keyboard.keyboard.press("Enter");
      await keyboard.waitForFunction(
        () => document.activeElement?.id === "main-content",
      );
      const focused = await keyboard.evaluate(
        () => document.activeElement?.id || "",
      );
      report.interactions.push({
        name: "skip-link-focuses-main",
        passed: focused === "main-content",
        focused,
      });
    } else {
      report.interactions.push({
        name: "skip-link-focuses-main",
        passed: false,
        focused: "",
      });
    }
    await keyboard.close();

    const history = await browser.newPage();
    await history.goto(localOrigin + "/", { waitUntil: "domcontentloaded" });
    await history.goto(localOrigin + "/html/projects/games.html", {
      waitUntil: "domcontentloaded",
    });
    await history.goBack({ waitUntil: "domcontentloaded" });
    const back = new URL(history.url()).pathname;
    await history.goForward({ waitUntil: "domcontentloaded" });
    const forward = new URL(history.url()).pathname;
    report.interactions.push({
      name: "browser-back-forward",
      passed: back === "/" && forward === "/html/projects/games.html",
      back,
      forward,
    });
    await history.close();

    // Verify the Figma-calibrated complete replacement in the real animation index.
    const hoverPage = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await hoverPage.goto(localOrigin + "/html/projects/animation.html", {
      waitUntil: "domcontentloaded",
    });
    await hoverPage.waitForFunction(
      () => Boolean(document.querySelector(".animation-work-row .eli-hover-frame .eli-hover-label")),
      null,
      { timeout: 12000 },
    );
    await hoverPage.waitForTimeout(1100);
    const hoverFrame = hoverPage.locator(".animation-work-row .eli-hover-frame").first();
    await hoverFrame.hover();
    await hoverPage.waitForFunction(() => {
      const frame = document.querySelector(".animation-work-row .eli-hover-frame");
      const label = frame?.querySelector(".eli-hover-label");
      return label && getComputedStyle(label).opacity === "1";
    }, null, { timeout: 5000 });
    const hoverResult = await hoverPage.evaluate(() => {
      const frame = document.querySelector(".animation-work-row .eli-hover-frame");
      const image = frame?.querySelector("img");
      const label = frame?.querySelector(".eli-hover-label");
      const canvas = label?.querySelector(".eli-hover-label__canvas");
      const poster = canvas?.querySelector(".eli-hover-label__frame");
      const titleJa = canvas?.querySelector(".eli-hover-label__title-ja");
      const subtitleEn = canvas?.querySelector(".eli-hover-label__subtitle-en");
      const seal = canvas?.querySelector(".eli-hover-label__stamp");
      const frameRect = frame?.getBoundingClientRect();
      const canvasRect = canvas?.getBoundingClientRect();
      const posterRect = poster?.getBoundingClientRect();
      const scale = Number.parseFloat(getComputedStyle(frame).getPropertyValue("--eli-hover-scale"));
      return {
        imageVisibility: image ? getComputedStyle(image).visibility : "",
        imageOpacity: image ? getComputedStyle(image).opacity : "",
        labelOpacity: label ? getComputedStyle(label).opacity : "",
        japaneseTitle: titleJa?.textContent || "",
        englishSubtitle: subtitleEn?.textContent || "",
        signature: seal?.querySelector(".eli-hover-label__signature-エ")?.textContent || "",
        scale,
        canvasWidth: canvasRect?.width || 0,
        canvasHeight: canvasRect?.height || 0,
        posterWidth: posterRect?.width || 0,
        posterHeight: posterRect?.height || 0,
        centerDeltaX: frameRect && canvasRect
          ? Math.abs((frameRect.left + frameRect.width / 2) - (canvasRect.left + canvasRect.width / 2))
          : Infinity,
        centerDeltaY: frameRect && canvasRect
          ? Math.abs((frameRect.top + frameRect.height / 2) - (canvasRect.top + canvasRect.height / 2))
          : Infinity,
        expectedWidth: 740 * scale,
        expectedHeight: 490 * scale,
        expectedPosterWidth: 700 * scale,
        expectedPosterHeight: 450 * scale,
      };
    });
    const hoverPassed =
      hoverResult.imageVisibility === "hidden" &&
      hoverResult.imageOpacity === "0" &&
      hoverResult.labelOpacity === "1" &&
      Boolean(hoverResult.japaneseTitle) &&
      Boolean(hoverResult.englishSubtitle) &&
      hoverResult.signature === "エ" &&
      Math.abs(hoverResult.canvasWidth - hoverResult.expectedWidth) < 2 &&
      Math.abs(hoverResult.canvasHeight - hoverResult.expectedHeight) < 2 &&
      Math.abs(hoverResult.posterWidth - hoverResult.expectedPosterWidth) < 2 &&
      Math.abs(hoverResult.posterHeight - hoverResult.expectedPosterHeight) < 2 &&
      hoverResult.centerDeltaX < 2 &&
      hoverResult.centerDeltaY < 2;
    report.interactions.push({
      name: "portfolio-image-hover-replaces-thumbnail-with-centered-figma-card",
      passed: hoverPassed,
      result: hoverResult,
    });
    await hoverPage.close();

    report.summary.failedChecks = report.checks.filter(
      (item) =>
        item.status !== 200 ||
        item.error ||
        !item.canonicalPass ||
        item.pageErrors?.length ||
        item.brokenLinks?.length ||
        item.failedRequests?.length ||
        item.metrics?.horizontalOverflow ||
        item.metrics?.images?.some((img) => img.failed),
    ).length;
    report.summary.failedInteractions = report.interactions.filter(
      (item) => !item.passed,
    ).length;
    await writeFile(
      join(output, "browser-qa-report.json"),
      JSON.stringify(report, null, 2),
      "utf8",
    );
    console.log(JSON.stringify(report.summary, null, 2));
    if (
      report.summary.failedChecks ||
      report.summary.failedInteractions ||
      report.summary.seriousOrCriticalAxe
    )
      process.exitCode = 1;
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}
main().catch(async (error) => {
  console.error("Browser QA failed: " + (error.stack || error.message));
  try {
    await new Promise((resolveClose) => server.close(resolveClose));
  } catch {}
  process.exitCode = 1;
});
