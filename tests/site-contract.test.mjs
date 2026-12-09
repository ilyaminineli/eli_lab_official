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
    assert.ok(
      fs.existsSync(path.join(root, file)),
      "Missing compatibility renderer: " + file,
    );
  }
});

test("breadcrumb map contains only existing HTML destinations", () => {
  const source = read("js/breadcrumb-map.js");
  const paths = [...source.matchAll(/href:\s*["']([^"']+\.html)["']/g)].map(
    (m) => m[1],
  );
  assert.ok(paths.length > 0, "No breadcrumb href entries detected.");
  for (const href of paths)
    assert.ok(fs.existsSync(path.join(root, href)), href);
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
    assert.match(html, /<h1\b/i, page + " should retain a page heading");
    assert.match(
      html,
      /<ol[^>]*class=["'][^"']*breadcrumb/i,
      page + " should retain breadcrumb mount",
    );
  }
});

test("static HTML contains no duplicate IDs on representative project indexes", () => {
  for (const page of [
    "html/projects/all.html",
    "html/projects/animation.html",
    "html/projects/cgi.html",
    "html/projects/artwork.html",
  ]) {
    const html = read(page).replace(/<!--[\s\S]*?-->/g, "");
    const ids = [...html.matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)].map(
      (m) => m[2],
    );
    assert.equal(new Set(ids).size, ids.length, page);
  }
});

test("the NXT canonical template is tracked and remains the source of page shells", () => {
  const template = read("templates/NXT_PAGE_TEMPLATE.html");
  const docs = read("docs/NXT_PAGE_SYSTEM.md");
  assert.match(template, /data-nxt-shell="v1"/);
  assert.match(template, /id="main-content"/);
  assert.match(
    docs,
    /templates\/NXT_PAGE_TEMPLATE\.html is the canonical source/,
  );
});

test("Geztålt event records sit outside the hero grid and use valid event routes", () => {
  const html = read("html/projects/audio/geztalt.html").replace(
    /<!--[\s\S]*?-->/g,
    "",
  );
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
  assert.ok(main, "Geztålt page should retain its main content landmark");
  const containerElements = [
    ...main.matchAll(
      /<([a-z][\w:-]*)\b[^>]*class=["'][^"']*\bcontainer\b[^"']*["'][^>]*>/gi,
    ),
  ];
  assert.equal(
    containerElements.length,
    0,
    "do not add a second fixed-width Bootstrap container inside the main container",
  );
  assert.ok(
    main.includes(
      '</div>\n    </div>\n    <hr />\n    <section class="eli-related-events">',
    ),
    "close the hero grid before the event section",
  );
  assert.ok(main.includes("</section>"), "close the related-events section");
  assert.ok(
    !main.includes("../../extra/live_events/../../extra/live_events/"),
    "do not retain malformed duplicated route segments",
  );
  assert.match(main, /href="geztalt\/gez_interview\.html">Say 中刄长下/);
  assert.equal(
    (main.match(/href="\.\.\/\.\.\/extra\/live_events\/la1\.html"/g) || [])
      .length,
    4,
  );
});

test("Concert at LA documentary images have contextual alternatives and named carousel controls", () => {
  const html = read("html/extra/live_events/la1.html");
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
  assert.equal(
    images.length,
    5,
    "the five existing event photographs remain present",
  );
  for (const [index, image] of images.entries()) {
    const alt = image.match(/\balt="([^"]*)"/i)?.[1] || "";
    assert.ok(
      alt.trim().length > 0,
      "event photograph " + (index + 1) + " needs contextual alt text",
    );
  }
  assert.match(html, /aria-label="Previous image"/);
  assert.match(html, /aria-label="Next image"/);
  assert.match(html, /aria-controls="carousel-example-generic"/);
});
