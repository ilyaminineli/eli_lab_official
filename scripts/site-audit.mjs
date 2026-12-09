#!/usr/bin/env node
/**
 * Static-source audit for eli_lab_official.
 * Reports legacy debt; does not rewrite files or claim browser/production validation.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IGNORE = new Set([".git", "node_modules", ".vercel", "old_pages"]);
const issues = [];
const stats = { html: 0, activeHtml: 0, archivedHtml: 0, js: 0, css: 0, localReferences: 0, templates: 0 };
const rel = (file) => path.relative(ROOT, file).split(path.sep).join("/");

function walk(dir, output = []) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(item.name)) continue;
    if (item.name.startsWith(".")) continue;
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
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    values[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return values;
}
function localTarget(raw, sourceFile) {
  if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) return null;
  const stripped = raw.split(/[?#]/, 1)[0];
  if (!stripped) return null;
  let decoded = stripped;
  try { decoded = decodeURIComponent(stripped); } catch { /* keep literal path */ }
  const target = path.resolve(path.dirname(sourceFile), decoded);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  return target;
}
function checkReference(raw, sourceFile, kind) {
  const target = localTarget(raw, sourceFile);
  if (!target) return;
  stats.localReferences += 1;
  if (![target, target + ".html", path.join(target, "index.html")].some(fs.existsSync)) {
    report("BROKEN_LOCAL_REFERENCE", sourceFile, `${kind}: ${raw}`);
  }
}
function normalizeCanonical(value) {
  try {
    const u = new URL(value);
    return u.origin + u.pathname.replace(/\/$/, "");
  } catch {
    return value;
  }
}

const files = walk(ROOT);
const htmlFiles = files.filter((file) => /\.html?$/i.test(file));
const archivedHtml = htmlFiles.filter((file) => rel(file).startsWith("old_pages/"));
const activeHtml = htmlFiles.filter((file) => !rel(file).startsWith("old_pages/"));
stats.activeHtml = activeHtml.length;
stats.archivedHtml = archivedHtml.length;
const canonicalOwners = new Map();
for (const file of activeHtml) {
  stats.html += 1;
  const html = fs.readFileSync(file, "utf8");
  const allTags = [...html.matchAll(/<(meta|link)\b[^>]*>/gi)].map((m) => m[0]);
  const attributes = allTags.map(parseAttributes);
  const descriptions = attributes.filter((a) => a.name?.toLowerCase() === "description");
  const canonicals = attributes.filter((a) => a.rel?.toLowerCase() === "canonical");
  const titles = [...html.matchAll(/<title\b[^>]*>[\s\S]*?<\/title>/gi)];
  const h1s = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)];
  if (!titles.length) report("MISSING_TITLE", file, "Missing <title>.");
  if (titles.length > 1) report("DUPLICATE_TITLE", file, `Found ${titles.length} title elements.`);
  if (descriptions.length > 1) report("DUPLICATE_DESCRIPTION", file, `Found ${descriptions.length} descriptions.`);
  if (canonicals.length > 1) report("DUPLICATE_CANONICAL", file, `Found ${canonicals.length} canonical links.`);
  if (!canonicals[0]?.href) report("MISSING_CANONICAL", file, "Missing canonical URL.");
  else {
    const canonical = normalizeCanonical(canonicals[0].href);
    const prior = canonicalOwners.get(canonical);
    if (prior) report("DUPLICATE_CANONICAL_URL", file, `Canonical also used by ${prior}: ${canonical}`);
    else canonicalOwners.set(canonical, rel(file));
  }
  if (!/<main\b/i.test(html)) report("MISSING_MAIN", file, "Missing main landmark (legacy exception may apply).");
  if (h1s.length !== 1) report("H1_COUNT", file, `Expected one H1; found ${h1s.length}.`);
  const ids = [...html.matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)].map((m) => m[2]);
  const observedIds = new Set();
  for (const id of ids) {
    if (observedIds.has(id)) report("DUPLICATE_ID", file, `Duplicate id="${id}".`);
    observedIds.add(id);
  }
  for (const tagMatch of html.matchAll(/<(a|img|script|iframe|source|video|audio|link)\b[^>]*>/gi)) {
    const name = tagMatch[1].toLowerCase();
    const a = parseAttributes(tagMatch[0]);
    if (name === "a" && a.href && !/^https?:/i.test(a.href)) checkReference(a.href, file, "href");
    if ((name === "img" || name === "script" || name === "source" || name === "iframe") && a.src) checkReference(a.src, file, "src");
    if (name === "link" && a.href && /stylesheet|icon|preload/i.test(a.rel || "")) checkReference(a.href, file, "href");
    if ((name === "video" || name === "audio") && a.src) checkReference(a.src, file, "src");
    if (a.poster) checkReference(a.poster, file, "poster");
    if (a.srcset) for (const source of a.srcset.split(",")) checkReference(source.trim().split(/\s+/)[0], file, "srcset");
  }
}

stats.js = files.filter((file) => /\.m?js$/i.test(file)).length;
stats.css = files.filter((file) => /\.css$/i.test(file)).length;

const breadcrumbMap = path.join(ROOT, "js", "breadcrumb-map.js");
if (fs.existsSync(breadcrumbMap)) {
  const content = fs.readFileSync(breadcrumbMap, "utf8");
  for (const match of content.matchAll(/href:\s*["']([^"']+\.html)["']/g)) {
    const target = path.resolve(ROOT, match[1]);
    if (!fs.existsSync(target)) report("BROKEN_BREADCRUMB_ROUTE", breadcrumbMap, match[1]);
  }
} else report("MISSING_BREADCRUMB_MAP", breadcrumbMap, "Expected js/breadcrumb-map.js.");

const templateCandidates = files.filter((file) => /(?:^|[/_-])NXT(?:[/_.-]|$)|template/i.test(rel(file)) && /\.html?$/i.test(file));
stats.templates = templateCandidates.length;
if (!stats.templates) {
  // The canonical template may be an internal working-copy source not tracked
  // in this repository. Its documentation is maintained in docs/NXT_PAGE_TEMPLATE.md.
  console.warn("NXT template source is not tracked as an HTML file; see docs/NXT_PAGE_TEMPLATE.md.");
}

console.log(JSON.stringify({ stats, issueCount: issues.length, issues }, null, 2));
if (issues.length) process.exitCode = 1;
