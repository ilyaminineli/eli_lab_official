import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateImageLabelScale,
  formatJapaneseEraDate,
  resolveJapaneseTitle,
  buildImageHoverLabel,
} from '../js/image-hover-labels.js';

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.className = '';
    this.textContent = '';
  }
  appendChild(child) { this.children.push(child); return child; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
}
const fakeDocument = {
  createElement(tagName) { return new FakeElement(tagName); },
};

test('uses the PSD 700x450 canvas as the scale reference for all five site sizes', () => {
  const cases = [
    [600, 300, 0.667],
    [700, 450, 1],
    [750, 450, 1],
    [750, 500, 1.071],
    [900, 300, 0.667],
    [350, 225, 0.5],
  ];
  for (const [width, height, expected] of cases) {
    assert.equal(calculateImageLabelScale(width, height), expected);
  }
  assert.equal(calculateImageLabelScale(0, 0), 1);
});

test('formats the live stamp as Japanese era date in JST', () => {
  assert.equal(
    formatJapaneseEraDate(new Date('2026-12-09T03:00:00.000Z')),
    '令和08年12月09日',
  );
});

test('resolves a Japanese title from explicit metadata or an existing Japanese title', () => {
  assert.equal(resolveJapaneseTitle({ id: '3d-essentials', title: '3D Essentials' }), '3D基本');
  assert.equal(resolveJapaneseTitle({ title: '山は覚えている' }), '山は覚えている');
  assert.equal(resolveJapaneseTitle({ titleJa: '半空間アパート', title: 'Semi-Spatial Apartment' }), '半空間アパート');
});

test('repeats one bilingual work title in the four PSD-defined positions inside one scaled canvas', () => {
  const label = buildImageHoverLabel({
    id: '3d-essentials',
    title: '3D Essentials',
    category: 'cgi',
    date: new Date('2026-12-09T03:00:00.000Z'),
  }, fakeDocument);

  assert.equal(label.className, 'eli-hover-label');
  assert.equal(label.attributes['aria-hidden'], 'true');
  assert.equal(label.children.length, 1);

  const canvas = label.children[0];
  assert.equal(canvas.className, 'eli-hover-label__canvas');
  assert.deepEqual(
    canvas.children.slice(0, 4).map((node) => [node.className, node.textContent]),
    [
      ['eli-hover-label__title-ja-small', '3D基本'],
      ['eli-hover-label__title-en-main', '3D Essentials'],
      ['eli-hover-label__title-ja-main', '3D基本'],
      ['eli-hover-label__title-en-small', '3D Essentials'],
    ],
  );
  assert.equal(canvas.children.length, 5);
  const stamp = canvas.children[4];
  assert.equal(stamp.className, 'eli-hover-label__stamp');
  assert.equal(stamp.children[0].textContent, 'エリラボ');
  assert.equal(stamp.children[1].textContent, '令和08年12月09日');
  assert.equal(stamp.children[1].attributes.datetime, '2026-12-09');
});

test('uses each image record wording in all four PSD title positions', () => {
  const label = buildImageHoverLabel({
    title: 'Semi-Spatial Apartment',
    titleJa: '半空間アパート',
    date: new Date('2026-12-09T03:00:00.000Z'),
  }, fakeDocument);
  const canvas = label.children[0];
  assert.equal(canvas.children[0].textContent, '半空間アパート');
  assert.equal(canvas.children[1].textContent, 'Semi-Spatial Apartment');
  assert.equal(canvas.children[2].textContent, '半空間アパート');
  assert.equal(canvas.children[3].textContent, 'Semi-Spatial Apartment');
});

test('uses the established エリラボ alias and katakana for unlisted English names', () => {
  const aliasLabel = buildImageHoverLabel({
    id: 'eli-audio',
    title: 'eli_lab (Ilya Minin)',
    date: new Date('2026-12-09T03:00:00.000Z'),
  }, fakeDocument);
  assert.equal(aliasLabel.children[0].children[4].children[0].textContent, 'エリラボ');

  assert.equal(
    resolveJapaneseTitle({ title: 'Unlisted' }),
    'アンリステッド',
  );
});
