#!/usr/bin/env node
/**
 * Whole-site route/dependency inventory.
 * Scans active HTML routes, classifies historical pages and NXT templates,
 * and follows only CSS/JavaScript dependencies reachable from active pages.
 * This is read-only and never rewrites project files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const DEFAULT_ORIGIN = process.env.SITE_ORIGIN || "https://elilab.vercel.app";
const IGNORE = new Set([
  ".git",
  "node_modules",
  ".vercel",
  "artifacts",
  "dist",
]);
const rel = (file, root = DEFAULT_ROOT) =>
  path.relative(root, file).split(path.sep).join("/");

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name) || entry.name.startsWith(".")) continue;
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(target, files);
    else files.push(target);
  }
  return files;
}

function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(
    /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g,
  )) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return result;
}

function routeForFile(file, root) {
  const relative = rel(file, root);
  return relative === "index.html" ? "/" : "/" + relative;
}

function findExistingPath(candidate, kind) {
  const candidates = [candidate];
  if (!path.extname(candidate)) {
    if (kind === "module-import") {
      candidates.push(
        candidate + ".js",
        candidate + ".mjs",
        candidate + ".css",
        candidate + ".json",
      );
      candidates.push(
        path.join(candidate, "index.js"),
        path.join(candidate, "index.mjs"),
      );
    } else if (kind === "css-import" || kind === "css-url") {
      candidates.push(candidate + ".css");
    } else {
      candidates.push(candidate + ".html", path.join(candidate, "index.html"));
    }
  }
  for (const item of candidates) {
    try {
      const info = fs.statSync(item);
      if (info.isFile()) return item;
      if (info.isDirectory()) {
        const indexFiles =
          kind === "module-import"
            ? ["index.js", "index.mjs"]
            : kind.startsWith("css-")
              ? ["index.css"]
              : ["index.html"];
        for (const indexFile of indexFiles) {
          const indexPath = path.join(item, indexFile);
          if (fs.statSync(indexPath).isFile()) return indexPath;
        }
      }
    } catch {}
  }
  return null;
}

function resolveReference(raw, sourceFile, kind, scope, root, siteOrigin) {
  const value = String(raw ?? "").trim();
  const base = { source: rel(sourceFile, root), scope, kind, reference: value };
  if (!value)
    return { ...base, local: false, exists: true, classification: "empty" };
  if (value.startsWith("#"))
    return { ...base, local: false, exists: true, classification: "fragment" };
  if (value.startsWith("//"))
    return { ...base, local: false, exists: true, classification: "external" };

  let targetUrl;
  try {
    targetUrl = new URL(
      value,
      new URL(routeForFile(sourceFile, root), siteOrigin + "/"),
    );
  } catch {
    return {
      ...base,
      local: true,
      exists: false,
      classification: "invalid-url",
      resolved: null,
    };
  }
  if (targetUrl.origin !== new URL(siteOrigin).origin) {
    return { ...base, local: false, exists: true, classification: "external" };
  }

  let pathname;
  try {
    pathname = decodeURIComponent(targetUrl.pathname);
  } catch {
    pathname = targetUrl.pathname;
  }
  const candidate = path.resolve(root, "." + (pathname || "/"));
  if (candidate !== root && !candidate.startsWith(root + path.sep)) {
    return {
      ...base,
      local: true,
      exists: false,
      classification: "outside-root",
      resolved: null,
    };
  }
  const actual = findExistingPath(candidate, kind);
  return {
    ...base,
    local: true,
    exists: Boolean(actual),
    classification: value.startsWith("/") ? "root-relative" : "page-relative",
    resolved: actual ? rel(actual, root) : rel(candidate, root),
  };
}

function javascriptReferences(source) {
  const refs = [];
  const patterns = [
    /\bfrom\s*["']([^"']+)["']/g,
    /\bimport\s*(?:\(\s*)?["']([^"']+)["']/g,
    /\brequire\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const value = match[1];
      if (value.startsWith(".") || value.startsWith("/"))
        refs.push(["module-import", value]);
    }
  }
  // Static media strings are checked only in modules reachable from live pages.
  for (const match of source.matchAll(
    /["']([^"']+\.(?:png|jpe?g|webp|gif|svg|mp4|webm|mp3|wav|ogg|pdf))["']/gi,
  )) {
    const value = match[1];
    if (
      value.startsWith("/") ||
      value.startsWith("./") ||
      value.startsWith("../") ||
      /(?:^|\/)images?\//i.test(value)
    ) {
      refs.push(["media-path-string", value]);
    }
  }
  return refs;
}

function cssReferences(source) {
  const refs = [];
  for (const match of source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi))
    refs.push(["css-url", match[1].trim()]);
  for (const match of source.matchAll(
    /@import\s+(?!url\()\s*["']([^"']+)["']/gi,
  ))
    refs.push(["css-import", match[1].trim()]);
  return refs;
}

function htmlReferences(source) {
  const refs = [];
  const html = source.replace(/<!--[\s\S]*?-->/g, "");
  for (const match of html.matchAll(
    /<(a|area|img|script|iframe|source|video|audio|link|embed|object)\b[^>]*>/gi,
  )) {
    const tagName = match[1].toLowerCase();
    const attr = attributes(match[0]);
    if ((tagName === "a" || tagName === "area") && attr.href)
      refs.push(["href", attr.href]);
    if (
      ["img", "script", "iframe", "source", "video", "audio", "embed"].includes(
        tagName,
      ) &&
      attr.src
    )
      refs.push(["src", attr.src]);
    if (tagName === "object" && attr.data) refs.push(["data", attr.data]);
    if (tagName === "link" && attr.href) refs.push(["href", attr.href]);
    if (attr.poster) refs.push(["poster", attr.poster]);
    if (attr.srcset) {
      for (const candidate of attr.srcset.split(",")) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) refs.push(["srcset", url]);
      }
    }
  }
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attr = attributes(match[0]);
    if (attr.property?.toLowerCase() === "og:image" && attr.content)
      refs.push(["og:image", attr.content]);
  }
  // Inline scripts resolve against the containing HTML route.
  for (const match of html.matchAll(
    /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    for (const [kind, value] of javascriptReferences(match[1]))
      refs.push(["inline-" + kind, value]);
  }
  return refs;
}

function pageSummary(file, source, root) {
  const html = source.replace(/<!--[\s\S]*?-->/g, "");
  const metadata = [...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map((match) =>
    attributes(match[0]),
  );
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const descriptions = metadata.filter(
    (item) => item.name?.toLowerCase() === "description",
  );
  const canonicals = metadata.filter((item) =>
    (item.rel || "").toLowerCase().split(/\s+/).includes("canonical"),
  );
  const robots = metadata.filter(
    (item) => item.name?.toLowerCase() === "robots",
  );
  const main = html.match(/<main\b[^>]*>/i)?.[0] || "";
  return {
    file: rel(file, root),
    route: routeForFile(file, root),
    title: titles[0]?.[1]?.replace(/<[^>]+>/g, "").trim() || "",
    titleCount: titles.length,
    description: descriptions[0]?.content || "",
    descriptionCount: descriptions.length,
    canonical: canonicals[0]?.href || "",
    canonicalCount: canonicals.length,
    robots: robots[0]?.content || "",
    robotsCount: robots.length,
    hasMain: Boolean(main),
    hasNxtV1: /\bdata-nxt-shell=["']v1["']/i.test(main),
    navCount: [...html.matchAll(/<nav\b[^>]*\bid=["']main-nav["']/gi)].length,
    mainCount: [...html.matchAll(/<main\b/gi)].length,
    h1Count: [...html.matchAll(/<h1\b/gi)].length,
    footerCount: [...html.matchAll(/<footer\b/gi)].length,
  };
}

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function buildRouteDependencyInventory(
  root = DEFAULT_ROOT,
  siteOrigin = DEFAULT_ORIGIN,
) {
  const resolvedRoot = path.resolve(root);
  const files = walk(resolvedRoot);
  const htmlFiles = files.filter((file) => /\.html?$/i.test(file));
  const templates = htmlFiles.filter((file) =>
    /(^|\/)templates\//i.test(rel(file, resolvedRoot)),
  );
  const historical = htmlFiles.filter((file) =>
    /(^|\/)old_pages\//i.test(rel(file, resolvedRoot)),
  );
  const templateSet = new Set(templates);
  const historicalSet = new Set(historical);
  const active = htmlFiles.filter(
    (file) => !templateSet.has(file) && !historicalSet.has(file),
  );
  const activeRoutes = active
    .map((file) => routeForFile(file, resolvedRoot))
    .sort();

  const manifestFile = path.join(resolvedRoot, "data", "public-works.mjs");
  let manifestSource = "";
  try {
    manifestSource = fs.readFileSync(manifestFile, "utf8");
  } catch {}
  const manifestRoutes = [
    ...new Set(
      [...manifestSource.matchAll(/\broute\s*:\s*["']([^"']+)["']/g)].map(
        (match) => match[1],
      ),
    ),
  ].sort();
  const manifestRouteSet = new Set(manifestRoutes);

  const routePolicy = readJson(
    path.join(resolvedRoot, "data", "route-classifications.json"),
    { routes: [] },
  );
  const routeClassifications = Array.isArray(routePolicy.routes)
    ? routePolicy.routes
    : [];
  const classificationMap = new Map(
    routeClassifications.map((item) => [item.route, item]),
  );
  const shellPolicy = readJson(
    path.join(resolvedRoot, "docs", "page-shell-exceptions.json"),
    { exceptions: [] },
  );
  const shellExceptions = Array.isArray(shellPolicy.exceptions)
    ? shellPolicy.exceptions
    : [];
  const shellExceptionPaths = new Set(shellExceptions.map((item) => item.path));

  const dependencies = [];
  const pages = active.map((file) => {
    const source = fs.readFileSync(file, "utf8");
    const summary = pageSummary(file, source, resolvedRoot);
    const refs = htmlReferences(source).map(([kind, raw]) =>
      resolveReference(raw, file, kind, "html", resolvedRoot, siteOrigin),
    );
    dependencies.push(...refs);
    return { ...summary, dependencies: refs };
  });

  // Follow only CSS/JS files referenced by active HTML, then their local imports.
  // Unused backup stylesheets and test fixtures are not part of the live graph.
  const pendingAssets = [];
  const queuedAssets = new Set();
  function enqueueAsset(reference) {
    if (!reference.local || !reference.exists || !reference.resolved) return;
    if (!/\.(?:css|m?js)$/i.test(reference.resolved)) return;
    if (queuedAssets.has(reference.resolved)) return;
    queuedAssets.add(reference.resolved);
    pendingAssets.push(reference.resolved);
  }
  for (const dependency of dependencies) enqueueAsset(dependency);

  const scannedAssets = new Set();
  while (pendingAssets.length) {
    const relativeFile = pendingAssets.shift();
    if (scannedAssets.has(relativeFile)) continue;
    scannedAssets.add(relativeFile);
    const file = path.join(resolvedRoot, relativeFile);
    if (!fs.existsSync(file)) continue;
    const source = fs.readFileSync(file, "utf8");
    const extension = path.extname(file).toLowerCase();
    const refs =
      extension === ".css"
        ? cssReferences(source)
        : javascriptReferences(source);
    for (const [kind, raw] of refs) {
      const resolved = resolveReference(
        raw,
        file,
        kind,
        extension === ".css" ? "css" : "javascript",
        resolvedRoot,
        siteOrigin,
      );
      dependencies.push(resolved);
      enqueueAsset(resolved);
    }
  }

  const manifestRoutesWithoutPage = manifestRoutes.filter((route) => {
    const routePath = route === "/" ? "/index.html" : route;
    let decoded;
    try {
      decoded = decodeURIComponent(routePath);
    } catch {
      decoded = routePath;
    }
    return !fs.existsSync(path.join(resolvedRoot, decoded.replace(/^\/+/, "")));
  });
  const activeRoutesNotInManifest = activeRoutes.filter(
    (route) => !manifestRouteSet.has(route),
  );
  const unclassifiedActiveRoutes = activeRoutesNotInManifest.filter(
    (route) => !classificationMap.has(route),
  );
  const staleRouteClassifications = routeClassifications.filter(
    (item) =>
      !activeRoutes.includes(item.route) || manifestRouteSet.has(item.route),
  );
  const pageByRoute = new Map(pages.map((page) => [page.route, page]));
  const routeClassificationDrift = routeClassifications.flatMap((policy) => {
    const page = pageByRoute.get(policy.route);
    if (!page) return [];
    const issues = [];
    if (policy.indexable !== false || policy.sitemap !== false) {
      issues.push({
        route: policy.route,
        issue: "archive-route-must-remain-noindex-and-out-of-sitemap",
      });
    }
    if (
      !page.robots
        .toLowerCase()
        .split(/[,\s]+/)
        .includes("noindex")
    ) {
      issues.push({
        route: policy.route,
        issue: "page-robots-must-include-noindex",
        actual: page.robots,
      });
    }
    if (policy.canonicalRequired !== false) {
      const expected = new URL(policy.route, siteOrigin + "/").href;
      if (page.canonicalCount !== 1 || page.canonical !== expected) {
        issues.push({
          route: policy.route,
          issue: "canonical-mismatch",
          actual: page.canonical,
          expected,
        });
      }
    }
    return issues;
  });

  const pagesWithoutNxtV1 = pages.filter((page) => !page.hasNxtV1);
  const unexceptedPagesWithoutNxtV1 = pagesWithoutNxtV1.filter(
    (page) => !shellExceptionPaths.has(page.file),
  );
  const staleShellExceptions = shellExceptions.filter((exception) => {
    const page = pages.find((item) => item.file === exception.path);
    return !page || page.hasNxtV1;
  });
  const unresolvedLocalDependencies = dependencies.filter(
    (item) => item.local && !item.exists,
  );
  const canonicalOwners = new Map();
  const duplicateCanonicalUrls = [];
  for (const page of pages) {
    if (!page.canonical) continue;
    let key = page.canonical;
    try {
      const parsed = new URL(key);
      key = parsed.origin + parsed.pathname.replace(/\/$/, "");
    } catch {}
    if (canonicalOwners.has(key))
      duplicateCanonicalUrls.push({
        canonical: key,
        files: [canonicalOwners.get(key), page.file],
      });
    else canonicalOwners.set(key, page.file);
  }
  const metadataGaps = pages.flatMap((page) => {
    const gaps = [];
    if (page.titleCount !== 1 || !page.title)
      gaps.push({
        file: page.file,
        issue: "title-count-or-empty",
        count: page.titleCount,
      });
    if (page.descriptionCount !== 1 || !page.description.trim())
      gaps.push({
        file: page.file,
        issue: "description-count-or-empty",
        count: page.descriptionCount,
      });
    if (page.canonicalCount !== 1 || !page.canonical)
      gaps.push({
        file: page.file,
        issue: "canonical-count-or-empty",
        count: page.canonicalCount,
      });
    return gaps;
  });

  return {
    generatedAt: new Date().toISOString(),
    siteOrigin,
    summary: {
      htmlFiles: htmlFiles.length,
      activePages: active.length,
      historicalPages: historical.length,
      templates: templates.length,
      cssFiles: [...scannedAssets].filter((file) => /\.css$/i.test(file))
        .length,
      javascriptFiles: [...scannedAssets].filter((file) =>
        /\.m?js$/i.test(file),
      ).length,
      activeRoutesInManifest: activeRoutes.filter((route) =>
        manifestRouteSet.has(route),
      ).length,
      activeRoutesNotInManifest: activeRoutesNotInManifest.length,
      classifiedNonManifestRoutes:
        activeRoutesNotInManifest.length - unclassifiedActiveRoutes.length,
      unclassifiedActiveRoutes: unclassifiedActiveRoutes.length,
      staleRouteClassifications: staleRouteClassifications.length,
      routeClassificationDrift: routeClassificationDrift.length,
      manifestRoutesWithoutPage: manifestRoutesWithoutPage.length,
      localDependencies: dependencies.filter((item) => item.local).length,
      externalDependencies: dependencies.filter(
        (item) => !item.local && item.classification === "external",
      ).length,
      unresolvedLocalDependencies: unresolvedLocalDependencies.length,
      activePagesWithoutNxtV1: pagesWithoutNxtV1.length,
      unexceptedPagesWithoutNxtV1: unexceptedPagesWithoutNxtV1.length,
      staleShellExceptions: staleShellExceptions.length,
      metadataGaps: metadataGaps.length,
      duplicateCanonicalUrls: duplicateCanonicalUrls.length,
    },
    activeRoutes,
    activeRoutesNotInManifest,
    unclassifiedActiveRoutes,
    staleRouteClassifications,
    routeClassificationDrift,
    manifestRoutesWithoutPage,
    pages,
    pagesWithoutNxtV1,
    unexceptedPagesWithoutNxtV1,
    staleShellExceptions,
    metadataGaps,
    historicalPages: historical.map((file) => rel(file, resolvedRoot)).sort(),
    templates: templates.map((file) => rel(file, resolvedRoot)).sort(),
    unresolvedLocalDependencies,
    duplicateCanonicalUrls,
    dependencies,
  };
}

async function main() {
  const report = buildRouteDependencyInventory();
  const outputIndex = process.argv.indexOf("--output");
  if (outputIndex >= 0 && process.argv[outputIndex + 1]) {
    const output = path.resolve(process.cwd(), process.argv[outputIndex + 1]);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, JSON.stringify(report, null, 2) + "\n", "utf8");
  }
  console.log(
    JSON.stringify(
      {
        summary: report.summary,
        activeRoutesNotInManifest: report.activeRoutesNotInManifest,
        unclassifiedActiveRoutes: report.unclassifiedActiveRoutes,
        staleRouteClassifications: report.staleRouteClassifications,
        routeClassificationDrift: report.routeClassificationDrift,
        unexceptedPagesWithoutNxtV1: report.unexceptedPagesWithoutNxtV1,
        staleShellExceptions: report.staleShellExceptions,
        manifestRoutesWithoutPage: report.manifestRoutesWithoutPage,
        unresolvedLocalDependencies: report.unresolvedLocalDependencies,
        metadataGaps: report.metadataGaps,
        duplicateCanonicalUrls: report.duplicateCanonicalUrls,
      },
      null,
      2,
    ),
  );

  const hardGates = [
    report.summary.unclassifiedActiveRoutes,
    report.summary.staleRouteClassifications,
    report.summary.routeClassificationDrift,
    report.summary.manifestRoutesWithoutPage,
    report.summary.unexceptedPagesWithoutNxtV1,
    report.summary.staleShellExceptions,
    report.summary.metadataGaps,
    report.summary.duplicateCanonicalUrls,
  ];
  const strictGates = [report.summary.unresolvedLocalDependencies];
  if (
    hardGates.some(Boolean) ||
    (process.argv.includes("--strict") && strictGates.some(Boolean))
  ) {
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(
      "Route/dependency inventory failed: " + (error.stack || error.message),
    );
    process.exitCode = 1;
  });
}
