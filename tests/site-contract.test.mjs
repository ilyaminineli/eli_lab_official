import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("legacy page renderers remain available as compatibility entry points", () => {
  for (const file of [
    "js/projects_3.js",
    "js/projects_4.js",
    "js/projects_text.js",
    "js/animaContent.js",
    "js/artPracticeGallery.js",
  ]) {
    assert.ok(fs.existsSync(path.join(root, file)), `Missing compatibility renderer: ${file}`);
  }
});

test("breadcrumb map contains only existing HTML destinations", () => {
  const source = read("js/breadcrumb-map.js");
  const paths = [...source.matchAll(/href:\s*["']([^"']+\.html)["']/g)].map((m) => m[1]);
  assert.ok(paths.length > 0, "No breadcrumb href entries detected.");
  for (const href of paths) assert.ok(fs.existsSync(path.join(root, href)), href);
});

test("category index pages preserve their content roots and heading structure", () => {
  const pages = [
    "html/projects/all.html",
    "html/projects/animation.html",
    "html/projects/cgi.html",
    "html/projects/artwork.html",
    "html/projects/audio.html",
    "html/projects/collaborations.html",
    "html/projects/games.html",
    "html/projects/interactive.html",
  ];
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<h1\b/i, `${page} should retain a page heading`);
    assert.match(html, /<ol[^>]*class=["'][^"']*breadcrumb/i, `${page} should retain breadcrumb mount`);
  }
});

test("static HTML contains no duplicate IDs on the representative project indexes", () => {
  for (const page of ["html/projects/all.html", "html/projects/animation.html", "html/projects/cgi.html", "html/projects/artwork.html"]) {
    const html = read(page);
    const ids = [...html.matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)].map((m) => m[2]);
    assert.equal(new Set(ids).size, ids.length, page);
  }
});
