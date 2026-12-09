#!/usr/bin/env node
/**
 * Supplementary whole-site audit for eli_lab_official.
 * Historical pages and NXT snippets are counted separately from live routes.
 * This pass reports legacy debt and never rewrites files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IGNORE = new Set([
  ".git",
  "node_modules",
  ".vercel",
  "artifacts",
  "dist",
]);
const issues = [];
const stats = {
  html: 0,
  activeHtml: 0,
  archivedHtml: 0,
  js: 0,
  css: 0,
  localReferences: 0,
  templates: 0,
};
const rel = (file) => path.relative(ROOT, file).split(path.sep).join("/");

function walk(dir, output = []) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(item.name) || item.name.startsWith(".")) continue;
    const absolute = path.join(dir, item.name);
    if (item.isDirectory()) walk(absolute, output);
    else output.push(absolute);
  }
  return output;
}
function report(code, file, detail) {
  issues.push({ code, file: file ? rel(file) : "", detail });
}
function parseAttributes(tag) {
  const values = {};
  for (const match of tag.matchAll(
    /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g,
  )) {
    values[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return values;
}
function localTarget(raw, sourceFile) {
  if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) return null;
  const stripped = raw.split(/[?#]/, 1)[0];
  if (!stripped) return null;
  let decoded = stripped;
  try {
    decoded = decodeURIComponent(stripped);
  } catch {}
  const target = decoded.startsWith("/")
    ? path.resolve(ROOT, "." + decoded)
    : path.resolve(path.dirname(sourceFile), decoded);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  return target;
}
function checkReference(raw, sourceFile, kind) {
  const target = localTarget(raw, sourceFile);
  if (!target) return;
  stats.localReferences += 1;
  if (
    ![target, target + ".html", path.join(target, "index.html")].some(
      fs.existsSync,
    )
  ) {
    report("BROKEN_LOCAL_REFERENCE", sourceFile, kind + ": " + raw);
  }
}
function normalizeCanonical(value) {
  try {
    const parsed = new URL(value);
    return parsed.origin + parsed.pathname.replace(/\/$/, "");
  } catch {
    return value;
  }
}

const files = walk(ROOT);
const htmlFiles = files.filter((file) => /\.html?$/i.test(file));
const archivedHtml = htmlFiles.filter((file) =>
  rel(file).startsWith("old_pages/"),
);
const templateHtml = htmlFiles.filter((file) =>
  rel(file).startsWith("templates/"),
);
const activeHtml = htmlFiles.filter(
  (file) =>
    !rel(file).startsWith("old_pages/") && !rel(file).startsWith("templates/"),
);
stats.html = htmlFiles.length;
stats.activeHtml = activeHtml.length;
stats.archivedHtml = archivedHtml.length;
stats.templates = templateHtml.length;

const canonicalOwners = new Map();
for (const file of activeHtml) {
  const source = fs.readFileSync(file, "utf8");
  const html = source.replace(/<!--[\s\S]*?-->/g, "");
  const tags = [...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(
    (match) => match[0],
  );
  const metadata = tags.map(parseAttributes);
  const descriptions = metadata.filter(
    (item) => item.name?.toLowerCase() === "description",
  );
  const canonicals = metadata.filter((item) =>
    item.rel?.toLowerCase().split(/\s+/).includes("canonical"),
  );
  const titles = [...html.matchAll(/<title\b[^>]*>[\s\S]*?<\/title>/gi)];
  const h1s = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)];
  if (!titles.length) report("MISSING_TITLE", file, "Missing <title>.");
  if (titles.length > 1)
    report(
      "DUPLICATE_TITLE",
      file,
      "Found " + titles.length + " title elements.",
    );
  if (!descriptions.length)
    report("MISSING_DESCRIPTION", file, "Missing meta description.");
  if (descriptions.length > 1)
    report(
      "DUPLICATE_DESCRIPTION",
      file,
      "Found " + descriptions.length + " description tags.",
    );
  if (canonicals.length > 1)
    report(
      "DUPLICATE_CANONICAL",
      file,
      "Found " + canonicals.length + " canonical links.",
    );
  if (!canonicals[0]?.href)
    report("MISSING_CANONICAL", file, "Missing canonical URL.");
  else {
    const canonical = normalizeCanonical(canonicals[0].href);
    const prior = canonicalOwners.get(canonical);
    if (prior)
      report(
        "DUPLICATE_CANONICAL_URL",
        file,
        "Canonical also used by " + prior + ": " + canonical,
      );
    else canonicalOwners.set(canonical, rel(file));
  }
  if (!/<main\b/i.test(html))
    report(
      "MISSING_MAIN",
      file,
      "Missing main landmark; review for a documented legacy exception.",
    );
  if (h1s.length !== 1)
    report("H1_COUNT", file, "Expected one H1; found " + h1s.length + ".");
  const ids = [...html.matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)].map(
    (match) => match[2],
  );
  const observedIds = new Set();
  for (const id of ids) {
    if (observedIds.has(id))
      report("DUPLICATE_ID", file, 'Duplicate id="' + id + '".');
    observedIds.add(id);
  }
  for (const match of html.matchAll(
    /<(a|img|script|iframe|source|video|audio|link)\b[^>]*>/gi,
  )) {
    const name = match[1].toLowerCase();
    const attr = parseAttributes(match[0]);
    if ((name === "a" || name === "link") && attr.href)
      checkReference(attr.href, file, "href");
    if (
      ["img", "script", "source", "iframe", "video", "audio"].includes(name) &&
      attr.src
    )
      checkReference(attr.src, file, "src");
    if (attr.poster) checkReference(attr.poster, file, "poster");
    if (attr.srcset) {
      for (const source of attr.srcset.split(","))
        checkReference(source.trim().split(/\s+/)[0], file, "srcset");
    }
  }
}

stats.js = files.filter((file) => /\.m?js$/i.test(file)).length;
stats.css = files.filter((file) => /\.css$/i.test(file)).length;
const breadcrumbMap = path.join(ROOT, "js", "breadcrumb-map.js");
if (fs.existsSync(breadcrumbMap)) {
  const content = fs.readFileSync(breadcrumbMap, "utf8");
  for (const match of content.matchAll(/href:\s*["']([^"']+\.html)["']/g)) {
    const target = path.resolve(ROOT, match[1]);
    if (!fs.existsSync(target))
      report("BROKEN_BREADCRUMB_ROUTE", breadcrumbMap, match[1]);
  }
} else
  report(
    "MISSING_BREADCRUMB_MAP",
    breadcrumbMap,
    "Expected js/breadcrumb-map.js.",
  );
const canonicalTemplate = path.join(
  ROOT,
  "templates",
  "NXT_PAGE_TEMPLATE.html",
);
if (!fs.existsSync(canonicalTemplate))
  report(
    "NXT_TEMPLATE_NOT_FOUND",
    canonicalTemplate,
    "Canonical NXT source is missing.",
  );

console.log(
  JSON.stringify({ stats, issueCount: issues.length, issues }, null, 2),
);
if (issues.length) process.exitCode = 1;
