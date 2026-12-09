import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateImageLabelMetrics,
  calculateImageLabelScale,
  formatJapaneseEraDate,
  resolveJapaneseTitle,
  buildImageHoverLabel,
  isGeneratedImageAlt,
} from "../js/image-hover-labels.js";

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.className = "";
    this.textContent = "";
  }
  appendChild(child) { this.children.push(child); return child; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
}
const fakeDocument = {
  createElement(tagName) { return new FakeElement(tagName); },
};

test("uses independent X/Y geometry scales and the limiting type scale for all five placeholders", () => {
  const cases = [
    [600, 300, 0.811, 0.612, 0.612],
    [700, 450, 0.946, 0.918, 0.918],
    [750, 450, 1.014, 0.918, 0.918],
    [750, 500, 1.014, 1.02, 1.014],
    [900, 300, 1.216, 0.612, 0.612],
  ];
  for (const [width, height, scaleX, scaleY, typeScale] of cases) {
    assert.deepEqual(calculateImageLabelMetrics(width, height), {
      scaleX, scaleY, typeScale,
    });
    assert.equal(calculateImageLabelScale(width, height), typeScale);
  }
  assert.deepEqual(calculateImageLabelMetrics(0, 0), {
    scaleX: 1, scaleY: 1, typeScale: 1,
  });
});

test("recognizes generated carousel alt text without discarding real descriptions", () => {
  assert.equal(isGeneratedImageAlt("Triple Baka image 1"), true);
  assert.equal(isGeneratedImageAlt("Game archive image 2"), true);
  assert.equal(isGeneratedImageAlt("A performer in a rehearsal room"), false);
});

test("formats the live stamp date in the Japanese imperial calendar and JST", () => {
  assert.equal(
    formatJapaneseEraDate(new Date("2026-12-09T03:00:00.000Z")),
    "令和08年12月09日",
  );
});

test("resolves title readings from explicit metadata, known names and katakana", () => {
  assert.equal(resolveJapaneseTitle({ id: "3d-essentials", title: "3D Essentials" }), "3D基本");
  assert.equal(resolveJapaneseTitle({ id: "triple-baka", title: "Triple Baka" }), "トリプルバカ");
  assert.equal(resolveJapaneseTitle({ title: "Triple Baka" }), "トリプルバカ");
  assert.equal(resolveJapaneseTitle({ title: "Elysium" }), "エリュシオン");
  assert.equal(resolveJapaneseTitle({ id: "eli-audio", title: "eli_lab" }), "エリラボ");
  assert.equal(resolveJapaneseTitle({ titleJa: "半空間アパート", title: "Semi-Spatial Apartment" }), "半空間アパート");
});

test("builds the enlarged Figma title hierarchy and date seal", () => {
  const label = buildImageHoverLabel({
    id: "triple-baka",
    title: "Triple Baka by Ilya Minin (Eli)",
    hoverTitleEn: "Triple Baka",
    titleJa: "トリプルバカ",
    date: new Date("2026-12-09T03:00:00.000Z"),
  }, fakeDocument);

  assert.equal(label.className, "eli-hover-label");
  assert.equal(label.attributes.role, "img");
  assert.equal(label.attributes["aria-label"], "トリプルバカ / Triple Baka");

  const canvas = label.children[0];
  assert.equal(canvas.className, "eli-hover-label__canvas");
  const poster = canvas.children[0];
  assert.equal(poster.className, "eli-hover-label__frame");
  const titleGroup = poster.children[0];
  const bilingual = titleGroup.children[0];
  assert.equal(bilingual.children[0].children[0].textContent, "トリプルバカ");
  assert.equal(bilingual.children[1].children[0].textContent, "Triple Baka");

  const stamp = titleGroup.children[1];
  assert.equal(stamp.children[0].textContent, "エ");
  assert.equal(stamp.children[1].textContent, "リ");
  const date = stamp.children[2];
  assert.equal(date.getAttribute("datetime"), "2026-12-09");
  assert.deepEqual(date.children.map((part) => part.textContent), [
    "令和", "08", "年", "12", "月", "09", "日",
  ]);
});

test("CSS makes the replacement visible by default, uses SVG type sizes and preserves carousel frame sizing", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../css/modern-business.css", import.meta.url), "utf8");
  assert.ok(css.includes(".eli-hover-label {"));
  assert.ok(css.includes("opacity: 1;"));
  assert.ok(css.includes("visibility: visible;"));
  assert.ok(css.includes(".eli-hover-frame > img {"));
  assert.ok(css.includes("opacity: 0 !important;"));
  assert.ok(css.includes("visibility: hidden !important;"));
  assert.ok(css.includes("font-size: calc(101px * var(--eli-hover-type-scale, 1));"));
  assert.ok(css.includes("font-size: calc(57.0169px * var(--eli-hover-type-scale, 1));"));
  assert.ok(css.includes('"MS UI Gothic"'));
  assert.ok(css.includes('"Meiryo UI"'));
  assert.ok(css.includes(".carousel-inner > .item > .eli-hover-frame {\n  display: table;"));
});

test("the enhancer targets every responsive image, including carousel images", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../js/image-hover-labels.js", import.meta.url), "utf8");
  assert.match(source, /'img.img-responsive'/);
});
