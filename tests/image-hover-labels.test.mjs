import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateImageLabelScale,
  formatJapaneseEraDate,
  resolveJapaneseTitle,
  buildImageHoverLabel,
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

test("fits the full 740×490 Figma component into each image size", () => {
  const cases = [
    [600, 300, 0.612],
    [700, 450, 0.918],
    [750, 450, 0.918],
    [750, 500, 1.014],
    [900, 300, 0.612],
    [370, 245, 0.5],
  ];
  for (const [width, height, expected] of cases) {
    assert.equal(calculateImageLabelScale(width, height), expected);
  }
  assert.equal(calculateImageLabelScale(0, 0), 1);
});

test("formats the date in the Japanese imperial calendar and JST", () => {
  assert.equal(formatJapaneseEraDate(new Date("2026-12-09T03:00:00.000Z")), "令和08年12月09日");
});

test("resolves Japanese names from metadata, work IDs and katakana", () => {
  assert.equal(resolveJapaneseTitle({ id: "3d-essentials", title: "3D Essentials" }), "3D基本");
  assert.equal(resolveJapaneseTitle({ id: "triple-baka", title: "Triple Baka" }), "トリプルバカ");
  assert.equal(resolveJapaneseTitle({ id: "eli-audio", title: "eli_lab" }), "エリラボ");
  assert.equal(resolveJapaneseTitle({ titleJa: "半空間アパート", title: "Semi-Spatial Apartment" }), "半空間アパート");
});

test("builds the Figma title group and segmented date seal", () => {
  const label = buildImageHoverLabel({
    id: "triple-baka",
    title: "Triple Baka by Ilya Minin (Eli)",
    hoverTitleEn: "Triple Baka",
    titleJa: "トリプルバカ",
    date: new Date("2026-12-09T03:00:00.000Z"),
  }, fakeDocument);

  const canvas = label.children[0];
  assert.equal(canvas.className, "eli-hover-label__canvas");
  const frame = canvas.children[0];
  assert.equal(frame.className, "eli-hover-label__frame");
  const titleGroup = frame.children[0];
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

test("a concise hover subtitle does not replace the full archive title", () => {
  const label = buildImageHoverLabel({
    title: "Triple Baka by Ilya Minin (Eli)",
    hoverTitleEn: "Triple Baka",
    titleJa: "トリプルバカ",
  }, fakeDocument);
  const subtitle = label.children[0].children[0].children[0].children[0].children[1];
  assert.equal(subtitle.children[0].textContent, "Triple Baka");
});

test("CSS follows the Figma dimensions, typography and full replacement state", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../css/modern-business.css", import.meta.url), "utf8");
  assert.match(css, /width:\s*740px;[\s\S]*height:\s*490px;/);
  assert.match(css, /left:\s*20px;[\s\S]*top:\s*20px;[\s\S]*width:\s*700px;[\s\S]*height:\s*450px;/);
  assert.match(css, /font-family:\s*"MS UI Gothic"/);
  assert.match(css, /font-family:\s*"Meiryo UI"/);
  assert.match(css, /visibility:\s*hidden\s*!important/);
});
