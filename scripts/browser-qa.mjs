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

    // Verify unified preview replacement, carousel preservation and standalone-image exclusion.
    const hoverPage = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await hoverPage.goto(localOrigin + "/html/projects/games/elysium.html", {
      waitUntil: "domcontentloaded",
    });
    await hoverPage.waitForFunction(
      () =>
        document.querySelectorAll(
          "#carousel-example-generic .carousel-inner .item .eli-hover-label",
        ).length === 4,
      null,
      { timeout: 12000 },
    );
    const carouselBefore = await hoverPage.evaluate(() => {
      const items = [
        ...document.querySelectorAll(
          "#carousel-example-generic .carousel-inner > .item",
        ),
      ];
      const activeIndex = items.findIndex((item) =>
        item.classList.contains("active"),
      );
      const frame = items[activeIndex]?.querySelector(".eli-hover-frame");
      const image = frame?.querySelector("img");
      const label = frame?.querySelector(".eli-hover-label");
      const canvas = label?.querySelector(".eli-hover-label__canvas");
      const frameRect = frame?.getBoundingClientRect();
      const canvasRect = canvas?.getBoundingClientRect();
      const scale = Number.parseFloat(
        getComputedStyle(frame).getPropertyValue("--eli-image-scale"),
      );
      const titleGroup = canvas?.querySelector(
        ".eli-hover-label__bilingual-title",
      );
      const titleFitScale = Number.parseFloat(
        getComputedStyle(titleGroup).getPropertyValue("--eli-title-fit-scale"),
      );
      const japaneseFontSize = getComputedStyle(
        canvas?.querySelector(".eli-hover-label__title-ja"),
      ).fontSize;
      const englishFontSize = getComputedStyle(
        canvas?.querySelector(".eli-hover-label__subtitle-en"),
      ).fontSize;
      const keyline = canvas?.querySelector(".eli-hover-label__frame");
      const stamp = canvas?.querySelector(".eli-hover-label__stamp");
      return {
        slideCount: items.length,
        activeIndex,
        previewSize: frame?.dataset.eliPreviewSize || "",
        imageVisibility: image ? getComputedStyle(image).visibility : "",
        imageOpacity: image ? getComputedStyle(image).opacity : "",
        labelVisibility: label ? getComputedStyle(label).visibility : "",
        labelOpacity: label ? getComputedStyle(label).opacity : "",
        japaneseTitle:
          canvas?.querySelector(".eli-hover-label__title-ja")?.textContent ||
          "",
        englishSubtitle:
          canvas?.querySelector(".eli-hover-label__subtitle-en")?.textContent ||
          "",
        frameWidth: frameRect?.width || 0,
        frameHeight: frameRect?.height || 0,
        canvasWidth: canvasRect?.width || 0,
        canvasHeight: canvasRect?.height || 0,
        scale,
        titleFitScale,
        japaneseFontSize,
        englishFontSize,
        keylineBorderWidth: keyline
          ? getComputedStyle(keyline, "::before").borderTopWidth
          : "",
        stampBorderWidth: stamp ? getComputedStyle(stamp).borderTopWidth : "",
        paperBackground: canvas ? getComputedStyle(canvas).backgroundColor : "",
        centerDeltaX:
          frameRect && canvasRect
            ? Math.abs(
                frameRect.left +
                  frameRect.width / 2 -
                  (canvasRect.left + canvasRect.width / 2),
              )
            : Infinity,
        centerDeltaY:
          frameRect && canvasRect
            ? Math.abs(
                frameRect.top +
                  frameRect.height / 2 -
                  (canvasRect.top + canvasRect.height / 2),
              )
            : Infinity,
      };
    });

    await hoverPage
      .locator("#carousel-example-generic .carousel-control.right")
      .click();
    await hoverPage.waitForFunction(
      () => {
        const items = [
          ...document.querySelectorAll(
            "#carousel-example-generic .carousel-inner > .item",
          ),
        ];
        return (
          items.findIndex((item) => item.classList.contains("active")) === 1
        );
      },
      null,
      { timeout: 6000 },
    );
    const carouselAfter = await hoverPage.evaluate(() => {
      const items = [
        ...document.querySelectorAll(
          "#carousel-example-generic .carousel-inner > .item",
        ),
      ];
      return {
        activeIndex: items.findIndex((item) =>
          item.classList.contains("active"),
        ),
        cardCount: items.filter((item) =>
          Boolean(item.querySelector(".eli-hover-label")),
        ).length,
      };
    });
    const carouselPassed =
      carouselBefore.slideCount === 4 &&
      ["600x300", "700x450", "750x450", "750x500", "900x300"].includes(
        carouselBefore.previewSize,
      ) &&
      carouselBefore.activeIndex === 0 &&
      carouselBefore.imageVisibility === "hidden" &&
      carouselBefore.imageOpacity === "0" &&
      carouselBefore.labelVisibility === "visible" &&
      carouselBefore.labelOpacity === "1" &&
      Boolean(carouselBefore.japaneseTitle) &&
      Boolean(carouselBefore.englishSubtitle) &&
      carouselBefore.titleFitScale > 0 &&
      carouselBefore.titleFitScale <= 1 &&
      carouselBefore.japaneseFontSize === "132px" &&
      carouselBefore.englishFontSize === "78px" &&
      carouselBefore.keylineBorderWidth === "3px" &&
      carouselBefore.stampBorderWidth === "4px" &&
      carouselBefore.paperBackground === "rgb(251, 255, 254)" &&
      Math.abs(carouselBefore.canvasWidth - 740 * carouselBefore.scale) < 2 &&
      Math.abs(carouselBefore.canvasHeight - 490 * carouselBefore.scale) < 2 &&
      carouselBefore.centerDeltaX < 2 &&
      carouselBefore.centerDeltaY < 2 &&
      carouselAfter.activeIndex === 1 &&
      carouselAfter.cardCount === 4;
    report.interactions.push({
      name: "single-scale-preview-replacement-preserves-carousel-navigation",
      passed: carouselPassed,
      before: carouselBefore,
      after: carouselAfter,
    });

    await hoverPage.goto(localOrigin + "/html/projects/artwork.html", {
      waitUntil: "domcontentloaded",
    });
    await hoverPage.waitForFunction(
      () => {
        const cards = [
          ...document.querySelectorAll(".portfolio-grid > .img-portfolio"),
        ];
        return (
          cards.length >= 9 &&
          cards.every((card) =>
            Boolean(card.querySelector(".eli-hover-frame .eli-hover-label")),
          )
        );
      },
      null,
      { timeout: 12000 },
    );
    const artworkGrid = await hoverPage.evaluate(() => {
      const cards = [
        ...document.querySelectorAll(".portfolio-grid > .img-portfolio"),
      ];
      const metrics = cards.map((card) => {
        const anchor = card.querySelector(":scope > .eli-hover-link");
        const frame = card.querySelector(".eli-hover-frame");
        if (!anchor || !frame) {
          return {
            hasAnchor: Boolean(anchor),
            hasFrame: Boolean(frame),
            width: 0,
          };
        }
        const cardStyle = getComputedStyle(card);
        const expectedWidth =
          card.clientWidth -
          parseFloat(cardStyle.paddingLeft || "0") -
          parseFloat(cardStyle.paddingRight || "0");
        const rect = frame.getBoundingClientRect();
        return {
          hasAnchor: true,
          hasFrame: true,
          cardWidth: expectedWidth,
          anchorWidth: anchor.getBoundingClientRect().width,
          width: rect.width,
          height: rect.height,
          ratio: rect.width / rect.height,
          preset: frame.dataset.eliPreviewSize,
          explicitReplacement:
            frame.querySelector("img")?.dataset.eliImageReplacement,
          hasLabel: Boolean(frame.querySelector(".eli-hover-label")),
        };
      });
      const widths = metrics.map((metric) => metric.width);
      const maxWidth = Math.max(...widths);
      const minWidth = Math.min(...widths);
      return {
        count: cards.length,
        metrics,
        widthSpread: maxWidth - minWidth,
        allFillColumns: metrics.every(
          (metric) =>
            metric.hasAnchor &&
            metric.hasFrame &&
            metric.hasLabel &&
            metric.explicitReplacement === "true" &&
            metric.preset === "750x500" &&
            metric.width >= metric.cardWidth * 0.96 &&
            Math.abs(metric.ratio - 1.5) < 0.01,
        ),
      };
    });
    report.interactions.push({
      name: "artwork-cards-all-use-full-width-750x500-preview-slots",
      passed:
        artworkGrid.count >= 9 &&
        artworkGrid.allFillColumns &&
        artworkGrid.widthSpread < 2,
      metrics: artworkGrid,
    });

    await hoverPage.goto(localOrigin + "/html/projects/all.html", {
      waitUntil: "domcontentloaded",
    });
    await hoverPage.waitForFunction(
      () =>
        document.querySelectorAll(
          ".portfolio-grid .img-portfolio .eli-hover-label",
        ).length === 8,
      null,
      { timeout: 10000 },
    );
    const fieldCards = await hoverPage.evaluate(() => {
      const cards = [
        ...document.querySelectorAll(".portfolio-grid .img-portfolio"),
      ];
      const frames = cards.map((card) =>
        card.querySelector(".eli-hover-frame"),
      );
      const widths = frames.map((frame) => frame.getBoundingClientRect().width);
      const aspectRatios = frames.map((frame) => {
        const rect = frame.getBoundingClientRect();
        return rect.width / rect.height;
      });
      const presetKeys = frames.map((frame) => frame.dataset.eliPreviewSize);
      const noTextClipping = frames.every((frame) => {
        const bilingual = frame.querySelector(
          ".eli-hover-label__bilingual-title",
        );
        if (!bilingual) return false;
        const parent = bilingual.getBoundingClientRect();
        return [
          ...bilingual.querySelectorAll(".eli-hover-label__line-text"),
        ].every((line) => {
          const rect = line.getBoundingClientRect();
          return rect.left >= parent.left - 1 && rect.right <= parent.right + 1;
        });
      });
      return {
        count: cards.length,
        widths,
        aspectRatios,
        presetKeys,
        noTextClipping,
        frameHeights: frames.map(
          (frame) => frame.getBoundingClientRect().height,
        ),
      };
    });
    const minWidth = Math.min(...fieldCards.widths);
    const maxWidth = Math.max(...fieldCards.widths);
    const fieldCardsPassed =
      fieldCards.count === 8 &&
      maxWidth - minWidth < 2 &&
      fieldCards.presetKeys.every((key) => key === "750x500") &&
      fieldCards.aspectRatios.every((ratio) => Math.abs(ratio - 1.5) < 0.01) &&
      fieldCards.noTextClipping;
    report.interactions.push({
      name: "browse-by-field-uses-one-fixed-preview-size-and-no-title-clipping",
      passed: fieldCardsPassed,
      metrics: fieldCards,
    });

    await hoverPage.goto(localOrigin + "/html/extra/art_practice/cgi.html", {
      waitUntil: "domcontentloaded",
    });
    await hoverPage.waitForFunction(
      () =>
        document.querySelectorAll(
          ".img-portfolio .eli-hover-frame .eli-hover-label",
        ).length === 2,
      null,
      { timeout: 8000 },
    );
    const previewCardsPassed = await hoverPage.evaluate(() => {
      const cards = [...document.querySelectorAll(".img-portfolio")];
      return (
        cards.length === 2 &&
        cards.every((card) => {
          const image = card.querySelector(".eli-hover-frame > img");
          const label = card.querySelector(".eli-hover-label");
          return (
            image &&
            label &&
            getComputedStyle(image).visibility === "hidden" &&
            getComputedStyle(label).visibility === "visible" &&
            !card.querySelector("h3")
          );
        })
      );
    });
    report.interactions.push({
      name: "preview-cards-use-image-title-instead-of-duplicate-h3",
      passed: previewCardsPassed,
    });

    await hoverPage.goto(localOrigin + "/html/extra/brief_history.html", {
      waitUntil: "domcontentloaded",
    });
    const ordinaryImageUntouched = await hoverPage.evaluate(() => {
      const image = document.querySelector("main img.img-responsive");
      return Boolean(
        image &&
        !image.closest(".eli-hover-frame") &&
        getComputedStyle(image).visibility !== "hidden" &&
        getComputedStyle(image).opacity !== "0",
      );
    });
    report.interactions.push({
      name: "ordinary-single-responsive-image-is-not-replaced",
      passed: ordinaryImageUntouched,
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
