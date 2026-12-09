import assert from "node:assert/strict";
import test from "node:test";
import {
  IMAGE_LABEL_SCALE_PRESETS,
  IMAGE_LABEL_SIZE_PRESETS,
  resolveImageLabelSizePreset,
  calculateImageLabelScale,
  calculateBilingualTitleFitScale,
  getImageReplacementType,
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
  appendChild(child) {
    this.children.push(child);
    return child;
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
  getAttribute(name) {
    return this.attributes[name];
  }
}
const fakeDocument = {
  createElement(tagName) {
    return new FakeElement(tagName);
  },
};
function fakeImage({ matches = [], closest = {} } = {}) {
  return {
    matches(selector) {
      return matches.includes(selector);
    },
    closest(selector) {
      return closest[selector] || null;
    },
  };
}

test("uses one fixed uniform scale for the five authored mockups", () => {
  assert.deepEqual(IMAGE_LABEL_SCALE_PRESETS, {
    "600x300": 0.6122448979591837,
    "700x450": 0.9183673469387755,
    "750x450": 0.9183673469387755,
    "750x500": 1.0135135135135136,
    "900x300": 0.6122448979591837,
  });
  for (const [size, scale] of Object.entries(IMAGE_LABEL_SCALE_PRESETS)) {
    const [width, height] = size.split("x").map(Number);
    assert.equal(calculateImageLabelScale(width, height), scale);
  }
  assert.equal(calculateImageLabelScale(370, 245), 0.5);
  assert.equal(calculateImageLabelScale(0, 0), 1);
});

test("resolves every preview to one of the five fixed artboard dimensions", () => {
  assert.deepEqual(Object.keys(IMAGE_LABEL_SIZE_PRESETS), [
    "600x300",
    "700x450",
    "750x450",
    "750x500",
    "900x300",
  ]);
  assert.equal(resolveImageLabelSizePreset(1500, 1000), "750x500");
  assert.equal(resolveImageLabelSizePreset(900, 300), "900x300");
  assert.equal(resolveImageLabelSizePreset(600, 300), "600x300");
  assert.equal(resolveImageLabelSizePreset(750, 450), "750x450");
  assert.equal(resolveImageLabelSizePreset(700, 450), "700x450");
  assert.equal(resolveImageLabelSizePreset(0, 0), "750x500");
  assert.equal(resolveImageLabelSizePreset(900, 300, "700x450"), "700x450");
});

test("enhances preview groups but leaves ordinary single images untouched", () => {
  assert.equal(getImageReplacementType(fakeImage()), "");

  assert.equal(
    getImageReplacementType(
      fakeImage({
        closest: { ".img-portfolio": {} },
      }),
    ),
    "portfolio-preview",
  );

  assert.equal(
    getImageReplacementType(
      fakeImage({
        closest: { ".eli-image-preview-group": {} },
      }),
    ),
    "preview-group",
  );

  assert.equal(
    getImageReplacementType(
      fakeImage({
        closest: { ".carousel-inner": { querySelectorAll: () => [{}, {}] } },
      }),
    ),
    "carousel",
  );

  assert.equal(
    getImageReplacementType(
      fakeImage({
        closest: { ".carousel-inner": { querySelectorAll: () => [{}] } },
      }),
    ),
    "",
  );

  assert.equal(
    getImageReplacementType(
      fakeImage({
        closest: {
          ".eli-image-archive": { querySelectorAll: () => [{}, {}, {}] },
        },
      }),
    ),
    "archive-gallery",
  );

  assert.equal(
    getImageReplacementType(
      fakeImage({
        closest: { ".row": { querySelectorAll: () => [{}, {}] } },
      }),
    ),
    "thumbnail-gallery",
  );

  assert.equal(
    getImageReplacementType(
      fakeImage({
        matches: ["[data-eli-image-replacement]"],
      }),
    ),
    "explicit",
  );
});

test("recognizes generated carousel alt text without discarding real descriptions", () => {
  assert.equal(isGeneratedImageAlt("Triple Baka image 1"), true);
  assert.equal(isGeneratedImageAlt("Game archive image 2"), true);
  assert.equal(isGeneratedImageAlt("A performer in a rehearsal room"), false);
});

test("formats the dynamic Japanese-era stamp date in JST", () => {
  assert.equal(
    formatJapaneseEraDate(new Date("2026-12-09T03:00:00.000Z")),
    "令和08年12月09日",
  );
});

test("uses semantic Japanese names for portfolio fields instead of blanket katakana", () => {
  assert.equal(
    resolveJapaneseTitle({ title: "Animation / Video Art" }),
    "映像・アニメーション",
  );
  assert.equal(
    resolveJapaneseTitle({ title: "Artwork / Physical Practice" }),
    "アートワーク・身体表現",
  );
  assert.equal(resolveJapaneseTitle({ title: "Sound / Music" }), "音声・音楽");
  assert.equal(resolveJapaneseTitle({ title: "CGI / 3D" }), "CGI・3D");
  assert.equal(resolveJapaneseTitle({ title: "Collaborations" }), "共同制作");
  assert.equal(resolveJapaneseTitle({ title: "Games" }), "ゲーム");
  assert.equal(
    resolveJapaneseTitle({ title: "Interactive Projects" }),
    "対話型企画",
  );
  assert.equal(resolveJapaneseTitle({ title: "Performance" }), "性能");
});

test("fits Japanese and English title lines with one shared content scale", () => {
  assert.equal(calculateBilingualTitleFitScale(700, 820, 386), 0.471);
  assert.equal(calculateBilingualTitleFitScale(250, 300, 386), 1);
  assert.equal(calculateBilingualTitleFitScale(0, 0, 386), 1);
});

test("resolves Japanese titles from explicit metadata, work IDs and katakana", () => {
  assert.equal(
    resolveJapaneseTitle({ id: "3d-essentials", title: "3D Essentials" }),
    "3D基本",
  );
  assert.equal(
    resolveJapaneseTitle({ id: "triple-baka", title: "Triple Baka" }),
    "トリプルバカ",
  );
  assert.equal(resolveJapaneseTitle({ title: "Triple Baka" }), "トリプルバカ");
  assert.equal(resolveJapaneseTitle({ title: "Elysium" }), "エリュシオン");
  assert.equal(
    resolveJapaneseTitle({ id: "eli-audio", title: "eli_lab" }),
    "エリラボ",
  );
  assert.equal(
    resolveJapaneseTitle({
      titleJa: "半空間アパート",
      title: "Semi-Spatial Apartment",
    }),
    "半空間アパート",
  );
});

test("builds the enlarged Figma title hierarchy and segmented date seal", () => {
  const label = buildImageHoverLabel(
    {
      id: "triple-baka",
      title: "Triple Baka by Ilya Minin (Eli)",
      hoverTitleEn: "Triple Baka",
      titleJa: "トリプルバカ",
      date: new Date("2026-12-09T03:00:00.000Z"),
    },
    fakeDocument,
  );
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
  assert.deepEqual(
    date.children.map((part) => part.textContent),
    ["令和", "08", "年", "12", "月", "09", "日"],
  );
});

test("one outer transform scales typography, frame and badge together", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(
    new URL("../css/modern-business.css", import.meta.url),
    "utf8",
  );
  assert.match(
    css,
    /transform:\s*translate\(-50%,\s*-50%\) scale\(var\(--eli-image-scale, 1\)\)/,
  );
  assert.match(
    css,
    /\.eli-hover-label__stamp\s*\{[\s\S]*?width:\s*82px;[\s\S]*?height:\s*123px;/,
  );
  assert.match(css, /font-size:\s*132px;/);
  assert.match(css, /font-size:\s*78px;/);
  assert.match(css, /border:\s*3px solid #252525;/);
  assert.match(css, /border:\s*4px solid #522c2d;/);
  assert.match(css, /background:\s*#fbfffe;/);
  assert.match(css, /transform:\s*scale\(var\(--eli-title-fit-scale, 1\)\)/);
  assert.doesNotMatch(css, /transform:\s*scaleX\(/);
  assert.doesNotMatch(
    css,
    /--eli-hover-scale-x|--eli-hover-scale-y|--eli-hover-type-scale|--eli-line-scale-x/,
  );
  assert.match(
    css,
    /\.eli-hover-label\s*\{[\s\S]*?opacity:\s*1;[\s\S]*?visibility:\s*visible;/,
  );
  assert.match(
    css,
    /\.eli-hover-frame\s*\{[\s\S]*?width:\s*min\(var\(--eli-preview-width, 750px\), 100%\);[\s\S]*?aspect-ratio:\s*var\(--eli-preview-aspect, 750 \/ 500\);/,
  );
  assert.match(
    css,
    /\.eli-hover-link\s*\{[\s\S]*?display:\s*block;[\s\S]*?width:\s*100%\s*!important;[\s\S]*?flex:\s*0 0 auto;/,
  );
  assert.match(
    css,
    /\.portfolio-grid\s*>\s*\.img-portfolio\s*>\s*\.eli-hover-link/,
  );
  assert.match(
    css,
    /\.eli-hover-frame\s*\{[\s\S]*?width:\s*100%;[\s\S]*?max-width:\s*var\(--eli-preview-width, 750px\);/,
  );
  assert.match(
    css,
    /\.eli-hover-label__title-ja\s*\{[\s\S]*?width:\s*max-content;[\s\S]*?overflow:\s*visible;/,
  );
  assert.match(
    css,
    /\.eli-hover-label__subtitle-en\s*\{[\s\S]*?width:\s*max-content;[\s\S]*?overflow:\s*visible;/,
  );
  assert.match(
    css,
    /\.eli-hover-frame\s*>\s*img\s*\{[\s\S]*?position:\s*absolute;[\s\S]*?object-fit:\s*contain;[\s\S]*?opacity:\s*0\s*!important;[\s\S]*?visibility:\s*hidden\s*!important;/,
  );
});

test("the enhancer does not globally target ordinary img-responsive elements", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(
    new URL("../js/image-hover-labels.js", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(source, /'img\.img-responsive'/);
  assert.match(source, /"\.img-portfolio img"/);
  assert.match(source, /'\.carousel-inner > \.item > img'/);
});
