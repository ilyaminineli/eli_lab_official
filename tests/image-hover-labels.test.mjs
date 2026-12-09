import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateImageLabelScale, formatJapaneseEraDate,
  resolveJapaneseTitle, buildImageHoverLabel,
} from '../js/image-hover-labels.js';
class FakeElement {
  constructor(tagName) { this.tagName = tagName.toUpperCase(); this.children = []; this.attributes = {}; this.className = ''; this.textContent = ''; }
  appendChild(child) { this.children.push(child); return child; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
}
const fakeDocument = { createElement(tagName) { return new FakeElement(tagName); } };

test('calibrates hover type scale against the five supplied placeholder canvases', () => {
  assert.equal(calculateImageLabelScale(700, 450), 1);
  assert.ok(calculateImageLabelScale(600, 300) > 0.7);
  assert.ok(calculateImageLabelScale(750, 450) > 1);
  assert.ok(calculateImageLabelScale(750, 500) > calculateImageLabelScale(750, 450));
  assert.ok(calculateImageLabelScale(900, 300) > calculateImageLabelScale(600, 300));
  assert.equal(calculateImageLabelScale(0, 0), 1);
});
test('formats the dynamic date stamp in the Japanese imperial calendar and JST', () => {
  assert.equal(formatJapaneseEraDate(new Date('2026-12-09T03:00:00.000Z')), '令和08年12月09日');
});
test('resolves a Japanese title for manifest and legacy image records', () => {
  assert.equal(resolveJapaneseTitle({ id: '3d-essentials', title: '3D Essentials' }), '3D基本');
  assert.equal(resolveJapaneseTitle({ title: '山は覚えている' }), '山は覚えている');
  assert.equal(resolveJapaneseTitle({ title: 'Study 01', category: 'cgi' }), '習作 01');
  assert.equal(resolveJapaneseTitle({ title: 'Untitled', category: 'photography' }), '写真資料');
});
test('builds a bilingual label with paired language levels and a vertical date stamp', () => {
  const label = buildImageHoverLabel({
    id: '3d-essentials', title: '3D Essentials', category: 'cgi',
    date: new Date('2026-12-09T03:00:00.000Z'),
  }, fakeDocument);
  assert.equal(label.className, 'eli-hover-label');
  assert.equal(label.attributes['aria-hidden'], 'true');
  const category = label.children[0].children[0];
  assert.equal(category.className, 'eli-hover-label__category');
  assert.equal(category.children[0].textContent, 'CGI・3D');
  assert.equal(category.children[1].textContent, 'CGI / 3D');
  const title = label.children[0].children[1];
  assert.equal(title.className, 'eli-hover-label__title');
  assert.equal(title.children[0].textContent, '3D基本');
  assert.equal(title.children[1].textContent, '3D Essentials');
  const stamp = label.children[1];
  assert.equal(stamp.className, 'eli-hover-label__stamp');
  assert.equal(stamp.children[0].textContent, 'エリ');
  assert.equal(stamp.children[1].textContent, '令和08年12月09日');
  assert.equal(stamp.children[1].attributes.datetime, '2026-12-09');
});
