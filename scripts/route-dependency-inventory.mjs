#!/usr/bin/env node
/**
 * Whole-site route/dependency inventory.
 * Read-only report across active, historical and template HTML, plus CSS/JS.
 * Use --strict only after the initial legacy baseline has been reviewed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_ORIGIN = "https://elilab.vercel.app";
const IGNORE = new Set([".git", "node_modules", ".vercel", "artifacts", "dist"]);
const rel = (file, root = DEFAULT_ROOT) => path.relative(root, file).split(path.sep).join("/");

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
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return result;
}

function routeForFile(file, root) {
  const relative = rel(file, root);
  return relative === "index.html" ? "/" : "/" + relative;
}

function findExistingPath(candidate) {
  const candidates = [candidate];
  if (!path.extname(candidate)) {
    candidates.push(candidate + ".html");
    candidates.push(path.join(candidate, "index.html"));
  }
  for (const item of candidates) {
    try {
      const info = fs.statSync(item);
      if (info.isFile()) return item;
      if (info.isDirectory() && fs.statSync(path.join(item, "index.html")).isFile()) {
        return path.join(item, "index.html");
      }
    } catch {}
  }
  return null;
}

function resolveReference(raw, sourceFile, kind, scope, root, siteOrigin) {
  const value = String(raw ?? "").trim();
  const base = { source: rel(sourceFile, root), scope, kind, reference: value };
  if (!value) return { ...base, local: false, exists: true, classification: "empty" };
  if (value.startsWith("#")) return { ...base, local: false, exists: true, classification: "fragment" };
  if (value.startsWith("//")) return { ...base, local: false, exists: true, classification: "external" };

  const origin = new URL(siteOrigin).origin;
  let targetUrl;
  try {
    targetUrl = new URL(value, new URL(routeForFile(sourceFile, root), siteOrigin + "/"));
  } catch {
    return { ...base, local: true, exists: false, classification: "invalid-url", resolved: null };
  }
  if (targetUrl.origin !== origin) {
    return { ...base, local: false, exists: true, classification: "external" };
  }

  let pathname;
  try { pathname = decodeURIComponent(targetUrl.pathname); }
  catch { pathname = targetUrl.pathname; }
  const candidate = path.resolve(root, "." + (pathname || "/"));
  if (candidate !== root && !candidate.startsWith(root + path.sep)) {
    return { ...base, local: true, exists: false, classification: "outside-root", resolved: null };
  }
  const actual = findExistingPath(candidate);
  return {
    ...base,
    local: true,
    exists: Boolean(actual),
    classification: value.startsWith("/") ? "root-relative" : "page-relative",
    resolved: actual ? rel(actual, root) : rel(candidate, root),
  };
}

function htmlReferences(source) {
  const refs = [];
  const html = source.replace(/<!--[\\s\\S]*?-->/g, "");
  for (const match of html.matchAll(/<(a|area|img|script|iframe|source|video|audio|link|embed|object)\b[^>]*>/gi)) {
    const tagName = match[1].toLowerCase();
    const attr = attributes(match[0]);
    if ((tagName === "a" || tagName === "area") && attr.href) refs.push(["href", attr.href]);
    if (["img", "script", "iframe", "source", "video", "audio", "embed"].includes(tagName) && attr.src) refs.push(["src", attr.src]);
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
    if (attr.property === "og:image" && attr.content) refs.push(["og:image", attr.content]);
  }
  return refs;
}

function cssReferences(source) {
  const refs = [];
  for (const match of source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) refs.push(["css-url", match[1].trim()]);
  for (const match of source.matchAll(/@import\s+(?!url\()\s*["']([^"']+)["']/gi)) refs.push(["css-import", match[1].trim()]);
  return refs;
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
      if (value.startsWith(".") || value.startsWith("/")) refs.push(["module-import", value]);
    }
  }
  for (const match of source.matchAll(/["']([^"']+\.(?:png|jpe?g|webp|gif|svg|mp4|webm|mp3|wav|ogg|pdf))["']/gi)) {
    const value = match[1];
    if (value.startsWith("/") || value.startsWith("./") || value.startsWith("../") || /(?:^|\/)images?\//i.test(value)) {
      refs.push(["media-path-string", value]);
    }
  }
  return refs;
}

function pageSummary(file, source, root) {
  const tags = [...source.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const canonical = tags.find((item) => (item.rel || "").toLowerCase().split(/\s+/).includes("canonical"))?.href || "";
  const main = source.match(/<main\b[^>]*>/i)?.[0] || "";
  const title = source.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() || "";
  const description = tags.find((item) => item.name?.toLowerCase() === "description")?.content || "";
  return {
    file: rel(file, root),
    route: routeForFile(file, root),
    title,
    description,
    canonical,
    hasMain: Boolean(main),
    hasNxtV1: /\bdata-nxt-shell=["']v1["']/i.test(main),
    navCount: [...source.matchAll(/<nav\b[^>]*\bid=["']main-nav["']/gi)].length,
    mainCount: [...source.matchAll(/<main\b/gi)].length,
    h1Count: [...source.matchAll(/<h1\b/gi)].length,
    footerCount: [...source.matchAll(/<footer\b/gi)].length,
  };
}

export function buildRouteDependencyInventory(root = DEFAULT_ROOT, siteOrigin = DEFAULT_ORIGIN) {
  const resolvedRoot = path.resolve(root);
  const files = walk(resolvedRoot);
  const htmlFiles = files.filter((file) => /\.html?$/i.test(file));
  const templates = htmlFiles.filter((file) => /(^|\/)templates\//i.test(rel(file, resolvedRoot)));
  const historical = htmlFiles.filter((file) => /(^|\/)old_pages\//i.test(rel(file, resolvedRoot)));
  const templateSet = new Set(templates);
  const historicalSet = new Set(historical);
  const active = htmlFiles.filter((file) => !templateSet.has(file) && !historicalSet.has(file));
  const activeRoutes = active.map((file) => routeForFile(file, resolvedRoot)).sort();

  const manifestFile = path.join(resolvedRoot, "data", "public-works.mjs");
  let manifestSource = "";
  try { manifestSource = fs.readFileSync(manifestFile, "utf8"); } catch {}
  const manifestRoutes = [...new Set([...manifestSource.matchAll(/\broute\s*:\s*["']([^"']+)["']/g)].map((match) => match[1]))].sort();
  const manifestRouteSet = new Set(manifestRoutes);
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

  const assetSources = files.filter((file) => /\.(?:css|m?js)$/i.test(file));
  for (const file of assetSources) {
    const source = fs.readFileSync(file, "utf8");
    const extension = path.extname(file).toLowerCase();
    const refs = extension === ".css" ? cssReferences(source) : javascriptReferences(source);
    for (const [kind, raw] of refs) {
      dependencies.push(resolveReference(raw, file, kind, extension === ".css" ? "css" : "javascript", resolvedRoot, siteOrigin));
    }
  }

  const manifestRoutesWithoutPage = manifestRoutes.filter((route) => {
    const routePath = route === "/" ? "/index.html" : route;
    let decoded;
    try { decoded = decodeURIComponent(routePath); } catch { decoded = routePath; }
    return !fs.existsSync(path.join(resolvedRoot, decoded.replace(/^\/+/, "")));
  });
  const activeRoutesNotInManifest = activeRoutes.filter((route) => !manifestRouteSet.has(route));
  const unresolvedLocalDependencies = dependencies.filter((item) => item.local && !item.exists);
  const canonicalOwners = new Map();
  const duplicateCanonicalUrls = [];
  for (const page of pages) {
    if (!page.canonical) continue;
    let key = page.canonical;
    try { const parsed = new URL(key); key = parsed.origin + parsed.pathname.replace(/\/$/, ""); } catch {}
    if (canonicalOwners.has(key)) duplicateCanonicalUrls.push({ canonical: key, files: [canonicalOwners.get(key), page.file] });
    else canonicalOwners.set(key, page.file);
  }

  return {
    generatedAt: new Date().toISOString(),
    siteOrigin,
    summary: {
      htmlFiles: htmlFiles.length,
      activePages: active.length,
      historicalPages: historical.length,
      templates: templates.length,
      cssFiles: files.filter((file) => /\.css$/i.test(file)).length,
      javascriptFiles: files.filter((file) => /\.m?js$/i.test(file)).length,
      activeRoutesInManifest: activeRoutes.filter((route) => manifestRouteSet.has(route)).length,
      activeRoutesNotInManifest: activeRoutesNotInManifest.length,
      manifestRoutesWithoutPage: manifestRoutesWithoutPage.length,
      localDependencies: dependencies.filter((item) => item.local).length,
      externalDependencies: dependencies.filter((item) => !item.local && item.classification === "external").length,
      unresolvedLocalDependencies: unresolvedLocalDependencies.length,
      activePagesWithoutNxtV1: pages.filter((page) => !page.hasNxtV1).length,
      pagesWithMissingTitle: pages.filter((page) => !page.title).length,
      pagesWithMissingDescription: pages.filter((page) => !page.description).length,
      pagesWithMissingCanonical: pages.filter((page) => !page.canonical).length,
      duplicateCanonicalUrls: duplicateCanonicalUrls.length,
    },
    activeRoutes,
    activeRoutesNotInManifest,
    manifestRoutesWithoutPage,
    pages,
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
  console.log(JSON.stringify({
    summary: report.summary,
    activeRoutesNotInManifest: report.activeRoutesNotInManifest,
    manifestRoutesWithoutPage: report.manifestRoutesWithoutPage,
    unresolvedLocalDependencies: report.unresolvedLocalDependencies,
    duplicateCanonicalUrls: report.duplicateCanonicalUrls,
  }, null, 2));
  if (process.argv.includes("--strict") && (
    report.summary.unresolvedLocalDependencies ||
    report.summary.manifestRoutesWithoutPage ||
    report.summary.duplicateCanonicalUrls
  )) process.exitCode = 1;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error("Route/dependency inventory failed: " + (error.stack || error.message));
    process.exitCode = 1;
  });
}
