import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { join, posix, resolve } from "node:path";
import {
  SITE_ORIGIN,
  PUBLIC_DIRECTORY_ROUTES,
  PUBLIC_WORKS,
  getIndexablePublicWorks,
  getSitemapRoutes,
} from "../data/public-works.mjs";
import { validateManifest } from "./generate-sitemap.mjs";

const root = resolve(process.env.SITE_ROOT || ".");
const origin = process.env.SITE_ORIGIN || SITE_ORIGIN;
const failures = [];

function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(["'])(.*?)\2/g,
  )) {
    result[match[1].toLowerCase()] = match[3];
  }
  return result;
}
function tags(html, name) {
  return [...html.matchAll(new RegExp("<" + name + "\\b[^>]*>", "gi"))].map(
    (m) => ({ raw: m[0], attrs: attributes(m[0]) }),
  );
}
async function exists(file) {
  try {
    await access(file, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}
function fileForRoute(route) {
  const pathname = decodeURIComponent(route.split(/[?#]/, 1)[0]);
  return join(
    root,
    pathname === "/" ? "index.html" : pathname.replace(/^\/+/, ""),
  );
}

async function validatePage(route, indexable) {
  const file = fileForRoute(route);
  if (!(await exists(file))) {
    failures.push({ type: "missing-route-file", route });
    return;
  }
  const html = await readFile(file, "utf8");
  const title = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const meta = tags(html, "meta");
  const links = tags(html, "link");
  const named = (name) =>
    meta.filter((tag) => (tag.attrs.name || "").toLowerCase() === name);
  const property = (name) =>
    meta.filter((tag) => (tag.attrs.property || "").toLowerCase() === name);
  const canonical = links.filter((tag) =>
    (tag.attrs.rel || "").toLowerCase().split(/\s+/).includes("canonical"),
  );
  const expected = new URL(route, origin).href;

  if (title.length !== 1 || !title[0][1].trim())
    failures.push({ type: "title-count-or-empty", route, count: title.length });
  if (
    named("description").length !== 1 ||
    !named("description")[0]?.attrs.content?.trim()
  )
    failures.push({
      type: "description-count-or-empty",
      route,
      count: named("description").length,
    });
  if (canonical.length !== 1)
    failures.push({ type: "canonical-count", route, count: canonical.length });
  if (canonical.length === 1 && canonical[0].attrs.href !== expected)
    failures.push({
      type: "canonical-mismatch",
      route,
      actual: canonical[0].attrs.href,
      expected,
    });
  if (named("robots").length !== 1)
    failures.push({
      type: "robots-count",
      route,
      count: named("robots").length,
    });
  const robots = named("robots")[0]?.attrs.content?.toLowerCase() || "";
  if (indexable && robots.includes("noindex"))
    failures.push({ type: "indexable-route-noindex", route, robots });
  if (!indexable && !robots.includes("noindex"))
    failures.push({
      type: "nonindexable-route-missing-noindex",
      route,
      robots,
    });

  const duplicateKeys = [
    ["og:type", property("og:type")],
    ["og:site_name", property("og:site_name")],
    ["og:title", property("og:title")],
    ["og:description", property("og:description")],
    ["og:url", property("og:url")],
    ["twitter:card", named("twitter:card")],
    ["twitter:title", named("twitter:title")],
    ["twitter:description", named("twitter:description")],
  ];
  for (const [key, list] of duplicateKeys)
    if (list.length > 1)
      failures.push({
        type: "duplicate-social-metadata",
        route,
        key,
        count: list.length,
      });
  if (
    property("og:url").length === 1 &&
    property("og:url")[0].attrs.content !== expected
  )
    failures.push({
      type: "og-url-mismatch",
      route,
      actual: property("og:url")[0].attrs.content,
      expected,
    });

  // Public pages must reference the shared site stylesheet. Bahnshift is
  // registered centrally in that stylesheet; no per-page font declaration is needed.
  const stylesheetRefs = links
    .filter((tag) =>
      (tag.attrs.rel || "").toLowerCase().split(/\s+/).includes("stylesheet"),
    )
    .map((tag) => tag.attrs.href || "");
  if (!stylesheetRefs.some((href) => /modern-business\.css/i.test(href))) {
    failures.push({ type: "missing-site-stylesheet", route });
  }
}

function referencePath(reference, sourceRoute) {
  if (
    !reference ||
    /^(?:#|mailto:|tel:|javascript:|data:|blob:)/i.test(reference)
  )
    return null;
  const normalizedReference = String(reference).replaceAll("\\", "/");
  let target;
  try {
    target = new URL(normalizedReference, new URL(sourceRoute, origin));
  } catch {
    return null;
  }
  if (target.origin !== new URL(origin).origin) return null;
  let pathname = decodeURIComponent(target.pathname);
  if (pathname.endsWith("/")) pathname += "index.html";
  return posix.extname(pathname) ? pathname : null;
}

async function validateReferences(route) {
  const file = fileForRoute(route);
  if (!(await exists(file))) return;
  const html = await readFile(file, "utf8");
  const refs = [];
  for (const match of html.matchAll(/\b(?:href|src)\s*=\s*(["'])(.*?)\1/gi))
    refs.push(match[2]);
  for (const match of html.matchAll(
    /\b(?:link|url|imgSrc)\s*:\s*(["'])(.*?)\1/g,
  ))
    refs.push(match[2]);
  for (const reference of new Set(refs)) {
    const pathname = referencePath(reference, route);
    if (!pathname) continue;
    const filePath = join(root, pathname.replace(/^\/+/, ""));
    if (!(await exists(filePath)))
      failures.push({
        type: "broken-internal-reference",
        route,
        reference,
        resolved: pathname,
      });
  }
}

async function main() {
  validateManifest({ origin });
  const sitemapRoutes = getSitemapRoutes();
  const nonindexable = PUBLIC_WORKS.filter(
    (work) =>
      work.public && work.publicationStatus === "published" && !work.indexable,
  );
  for (const route of sitemapRoutes) await validatePage(route, true);
  for (const work of nonindexable) await validatePage(work.route, false);

  const sitemapFile = join(root, "sitemap.xml");
  if (!(await exists(sitemapFile))) failures.push({ type: "missing-sitemap" });
  else {
    const xml = await readFile(sitemapFile, "utf8");
    if (
      !/^<\?xml\s+version="1\.0"\s+encoding="UTF-8"\?>\s*<urlset\b[\s\S]*<\/urlset>\s*$/.test(
        xml,
      )
    )
      failures.push({ type: "invalid-sitemap-envelope" });
    const actual = [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) =>
      m[1]
        .replaceAll("&amp;", "&")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"')
        .replaceAll("&apos;", "'"),
    );
    const expected = sitemapRoutes
      .map((route) => new URL(route, origin).href)
      .sort();
    if (actual.length !== new Set(actual).size)
      failures.push({ type: "duplicate-sitemap-url", count: actual.length });
    if (JSON.stringify([...actual].sort()) !== JSON.stringify(expected))
      failures.push({
        type: "sitemap-coverage-mismatch",
        expectedCount: expected.length,
        actualCount: actual.length,
        missing: expected.filter((url) => !actual.includes(url)),
        extra: actual.filter((url) => !expected.includes(url)),
      });
    for (const url of actual)
      if (new URL(url).origin !== new URL(origin).origin)
        failures.push({ type: "sitemap-wrong-origin", url });
  }

  const robotsFile = join(root, "robots.txt");
  if (!(await exists(robotsFile)))
    failures.push({ type: "missing-robots-txt" });
  else {
    const robots = await readFile(robotsFile, "utf8");
    const line = robots
      .split(/\r?\n/)
      .find((item) => /^\s*Sitemap:/i.test(item));
    const expected = new URL("/sitemap.xml", origin).href;
    if (!line || line.split(/\s+/).at(-1) !== expected)
      failures.push({
        type: "robots-sitemap-mismatch",
        actual: line || null,
        expected,
      });
  }

  const images = new Set([
    ...PUBLIC_WORKS.filter((work) => work.public && work.thumbnail).map(
      (work) => work.thumbnail,
    ),
    ...PUBLIC_DIRECTORY_ROUTES.filter((page) => page.thumbnail).map(
      (page) => page.thumbnail,
    ),
  ]);
  for (const image of images) {
    if (!(await exists(join(root, image.replace(/^\/+/, ""))))) {
      failures.push({ type: "missing-manifest-thumbnail", image });
    }
  }
  const canonicalWorkRoutes = new Set(
    getIndexablePublicWorks().map((work) => work.route),
  );
  const missingCanonicalRoutes = [...canonicalWorkRoutes].filter(
    (route) => !getSitemapRoutes().includes(route),
  );
  for (const route of missingCanonicalRoutes) {
    failures.push({ type: "published-work-route-not-indexed", route });
  }

  const linkRoutes = new Set([
    ...PUBLIC_DIRECTORY_ROUTES.map((item) => item.route),
    ...getIndexablePublicWorks().map((item) => item.route),
    ...nonindexable.map((work) => work.route),
  ]);
  for (const route of linkRoutes) await validateReferences(route);

  const summary = {
    directoryRoutes: PUBLIC_DIRECTORY_ROUTES.length,
    manifestWorkRecords: PUBLIC_WORKS.length,
    indexableWorkRecords: getIndexablePublicWorks().length,
    nonindexableWorkRecords: nonindexable.length,
    sitemapUrls: sitemapRoutes.length,
    internalRoutesChecked: linkRoutes.size,
    failures: failures.length,
    failureDetails: failures,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (failures.length) process.exitCode = 1;
}
main().catch((error) => {
  console.error("Site validation failed: " + (error.stack || error.message));
  process.exitCode = 1;
});
