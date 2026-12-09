#!/usr/bin/env node
/**
 * eli_lab static-site integrity audit.
 *
 * Checks local HTML references, page-shell basics, duplicated metadata,
 * route canonical uniqueness, breadcrumb-map drift and the presence of a
 * canonical NXT template. This intentionally reports rather than rewrites.
 *
 * Run: node scripts/site-audit.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IGNORE_DIRS = new Set([".git", "node_modules", ".vercel"]);
const issues = [];
const stats = { html: 0, js: 0, css: 0, references: 0, templates: 0 };

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && entry.name !== ".well-known") continue;
    if (IGNORE_DIRS.has(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}
const files = walk(ROOT);
const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join("/");
const htmlFiles = files.filter((f) => /\.html?$/i.test(f));
const known = new Set(files.map(rel));
const canonicals = new Map();
const routePaths = new Set(htmlFiles.map((f) => rel(f)));
const breadcrumbFile = path.join(ROOT, "js", "breadcrumb-map.js");

function issue(code, file, detail) {
  issues.push({ code, file: file ? rel(file) : "", detail });
}
function attrs(tag) {
  const out = {};
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return out;
}
function resolveLocal(raw, from) {
  if (!raw || /^(?:[a-z]+:|\/\/|#|data:|blob:|mailto:|tel:|javascript:)/i.test(raw)) return null;
  let clean = raw.split("#")[0].split("?")[0];
  if (!clean) return null;
  try { clean = decodeURIComponent(clean); } catch { /* retain original */ }
  const target = path.resolve(path.dirname(from), clean);
  return target.startsWith(ROOT + path.sep) || target === ROOT ? target : null;
}
function checkReference(raw, from, kind) {
  const target = resolveLocal(raw, from);
  if (!target) return;
  stats.references += 1;
  const candidates = [target, target + ".html", path.join(target, "index.html")];
  if (!candidates.some((candidate) => fs.existsSync(candidate))) {
    issue("BROKEN_LOCAL_REFERENCE", from, `${kind}: ${raw}`);
  }
}

for (const file of htmlFiles) {
  stats.html += 1;
  const source = fs.readFileSync(file, "utf8");
  const tags = [...source.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map((m) => m[0]);
  const metas = tags.map(attrs);
  const titleTags = [...source.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const canonicalTags = metas.filter((a) => a.rel?.toLowerCase() === "canonical");
  const canonicalLinks = tags.map(attrs).filter((a) => a.rel?.toLowerCase() === "canonical");
  const canonical = canonicalLinks[0]?.href;
  const desc = metas.filter((a) => a.name?.toLowerCase() === "description");
  if (!titleTags.length) issue("MISSING_TITLE", file, "Page has no <title>.");
  if (titleTags.length > 1) issue("DUPLICATE_TITLE", file, `Found ${titleTags.length} title elements.`);
  if (desc.length > 1) issue("DUPLICATE_DESCRIPTION", file, `Found ${desc.length} description tags.`);
  if (canonicalLinks.length > 1) issue("DUPLICATE_CANONICAL", file, `Found ${canonicalLinks.length} canonical links.`);
  if (canonical) {
    if (canonicals.has(canonical)) issue("DUPLICATE_CANONICAL_URL", file, `Also used by ${canonicals.get(canonical)}: ${canonical}`);
    else canonicals.set(canonical, rel(file));
  } else {
    issue("MISSING_CANONICAL", file, "No canonical link.");
  }

  if (!/<main\b/i.test(source)) issue("MISSING_MAIN", file, "No <main> landmark; legacy exceptions may be recorded in the route registry.");
  const h1 = [...source.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1.length !== 1) issue("H1_COUNT", file, `Expected one H1, found ${h1.length}.`);
  const ids = [...source.matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)].map((m) => m[2]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) issue("DUPLICATE_ID", file, `id="${id}" appears more than once.`);
    seen.add(id);
  }

  for (const match of source.matchAll(/<(a|img|script|iframe|source|video|audio|link)\b[^>]*>/gi)) {
    const tag = match[0];
    const name = match[1].toLowerCase();
    const a = attrs(tag);
    if (name === "a" && a.href) checkReference(a.href, file, "href");
    if (name === "img" && a.src) checkReference(a.src, file, "src");
    if (name === "script" && a.src) checkReference(a.src, file, "src");
    if (name === "link" && a.href && /stylesheet|icon|preload/i.test(a.rel || "")) checkReference(a.href, file, "href");
    if (name === "source" && a.src) checkReference(a.src, file, "src");
    if ((name === "video" || name === "audio") && a.src) checkReference(a.src, file, "src");
    if (a.poster) checkReference(a.poster, file, "poster");
    if (a.srcset) {
      for (const candidate of a.srcset.split(",")) checkReference(candidate.trim().split(/\s+/)[0], file, "srcset");
    }
  }
}

for (const file of files.filter((f) => /\.m?js$/i.test(f) && !f.includes("node_modules"))) stats.js += 1;
for (const file of files.filter((f) => /\.css$/i.test(f) && !f.includes("node_modules"))) stats.css += 1;

if (!fs.existsSync(breadcrumbFile)) issue("MISSING_BREADCRUMB_MAP", breadcrumbFile, "js/breadcrumb-map.js is missing.");
else {
  const map = fs.readFileSync(breadcrumbFile, "utf8");
  for (const match of map.matchAll(/href:\s*["']([^"']+\.html)["']/g)) {
    const destination = path.resolve(ROOT, match[1]);
    if (!fs.existsSync(destination)) issue("BROKEN_BREADCRUMB_ROUTE", breadcrumbFile, match[1]);
  }
}

const templateCandidates = files.filter((f) => /(?:^|[/_-])NXT(?:[/_.-]|$)|template/i.test(rel(f)) && /\.html?$/i.test(f));
stats.templates = templateCandidates.length;
if (!templateCandidates.length) {
  issue("NXT_TEMPLATE_NOT_FOUND", null, "No NXT/template HTML file is currently tracked; identify the intended source before formalizing the template contract.");
}

const report = {
  generatedAt: new Date().toISOString(),
  root: ROOT,
  stats,
  issueCount: issues.length,
  issues,
};
console.log(JSON.stringify(report, null, 2));
if (issues.length) process.exitCode = 1;
