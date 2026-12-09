const CATEGORY_LABELS = Object.freeze({
  animation: { ja: 'アニメーション', en: 'Animation / Video Art' },
  audio: { ja: '音響・音楽', en: 'Sound / Music' },
  'audio-release': { ja: '音源作品', en: 'Audio Release' },
  interview: { ja: 'インタビュー', en: 'Interview' },
  interactive: { ja: 'インタラクティブ作品', en: 'Interactive Work' },
  games: { ja: 'ゲーム', en: 'Games' },
  cgi: { ja: 'CGI・3D', en: 'CGI / 3D' },
  drawing: { ja: 'ドローイング', en: 'Drawing' },
  painting: { ja: '絵画', en: 'Painting' },
  'mixed-media': { ja: 'ミクストメディア', en: 'Mixed Media' },
  photography: { ja: '写真', en: 'Photography' },
  installation: { ja: 'インスタレーション', en: 'Installation' },
  'live-event': { ja: 'ライブイベント', en: 'Live Event' },
  performance: { ja: 'パフォーマンス', en: 'Performance' },
  collaboration: { ja: '共同制作', en: 'Collaboration' },
});
const JAPANESE_TITLES_BY_ID = Object.freeze({
  bogorodskoe: 'ボゴロツコエ',
  'daly-syndrome': 'デイリー・シンドローム',
  'ewp-project': 'EWPプロジェクト',
  'get-hit-below': 'ゲット・ヒット・ビロウ',
  'last-day-kasane-teto': '重音テトの最後の日',
  'triple-baka': 'トリプルバカ',
  'yama-ha-oboeteiru': '山は覚えている',
  'eli-audio': 'eli_lab',
  geztalt: 'ゲツタルト',
  'shiawase-ga-kowai': 'しあわせがこわい',
  'someones-voice': 'だれかの声',
  tanerlach: 'タネルラッハ',
  'inorganic-structures-recycling': 'エパオルガーニステンラクテイデンキエリューテュス',
  'lab-announcement-3': 'ラボ・アナウンスメント 3',
  'geztalt-interview': '中刄长下 — ゲツタルト・インタビュー',
  belial: 'ベリアル',
  metaliminal: 'メタリミナル',
  outsider: 'アウトサイダー',
  sleepdom: 'スリープダム',
  'night-mafia': 'ナイト・マフィア',
  'desolation-odyssey': 'デソレーション・オデッセイ',
  elysium: 'エリュシオン',
  'semi-spatial-apartment': '半空間アパート',
  '3d-essentials': '3D基本',
  'painting-archive': '絵画習作',
  'mixed-technique-archive': '混合技法',
  'single-photographs': '単写真',
  autoportrait: '自画像',
  portraits: '肖像',
  unreal: '非現実',
  'installations-archive': 'インスタレーション',
  'serial-experiments-lens': 'レンズの連続実験',
  'serial-experiments-lens-set-one': 'レンズの連続実験：セット1',
  'uncanny-bar': '不気味なバー',
  'concert-at-la': 'LAでのコンサート',
  'no-skin': 'ノー・スキン',
  'pacansky-ballet': 'パツァンスキー・バレエ',
  orthofuture: 'オルソフューチャー',
  'london-hello': 'ロンドン・ハロー',
  'jewish-gift-drawing-collection': 'ユダヤ基金への贈り物',
  'meatpacking-biennale-part-1': 'ミートパッキング・ビエンナーレ 第1部',
});
const JAPANESE_TITLES_BY_NAME = Object.freeze({
  '3d essentials': '3D基本',
  'semi-spatial apartment': '半空間アパート',
  'painting studies': '絵画習作',
  'mixed technique': '混合技法',
  'single photographs': '単写真',
  autoportrait: '自画像',
  portraits: '肖像',
  unreal: '非現実',
  installations: 'インスタレーション',
  'serial experiments lens': 'レンズの連続実験',
  'uncanny bar': '不気味なバー',
  'concert at la': 'LAでのコンサート',
  'no skin': 'ノー・スキン',
  'pacansky ballet': 'パツァンスキー・バレエ',
  orthofuture: 'オルソフューチャー',
  'london hello': 'ロンドン・ハロー',
  'a gift to a jewish fund': 'ユダヤ基金への贈り物',
  'meatpacking biennale': 'ミートパッキング・ビエンナーレ',
  'cgi 3d': 'CGI・3D',
  'cgi 3d studies': 'CGI・3D',
  'cgi 3d practice archive': 'CGI・3D',
  'animation video art': 'アニメーション',
  'sound music': '音響・音楽',
  'artwork physical practice': '美術・物質的実践',
  'games interactive fiction': 'ゲーム・インタラクティブ作品',
  games: 'ゲーム',
  collaborations: '共同制作',
  performances: 'パフォーマンス',
  'live events': 'ライブイベント',
  exhibitions: '展覧会',
  'art practice': '美術制作',
});
const SELECTOR = [
  'img.img-hover', '.eli-image-archive-item img', '.eli-image-archive img',
  '.eli-project-media img', '[data-nxt-pattern="photo-series"] img',
  '.photo-collection-grid img',
].join(', ');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
function text(value) { return value == null ? '' : String(value).trim(); }
function normalizeLookup(value) {
  return text(value).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function hasJapanese(value) { return /[\u3040-\u30ff\u3400-\u9fff]/u.test(text(value)); }

export function calculateImageLabelScale(width, height) {
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return 1;
  return Number(clamp(Math.sqrt((w / 700) * (h / 450)), 0.58, 1.35).toFixed(3));
}
export function formatJapaneseEraDate(date = new Date()) {
  const safeDate = date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date();
  const parts = new Intl.DateTimeFormat('ja-JP-u-ca-japanese', {
    era: 'long', year: '2-digit', month: '2-digit', day: '2-digit', timeZone: 'Asia/Tokyo',
  }).formatToParts(safeDate);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return \`\${values.era || '令和'}\${values.year || ''}年\${values.month || ''}月\${values.day || ''}日\`;
}
function categoryFor(item = {}) {
  const category = text(item.category).toLowerCase();
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];
  const label = text(item.categoryLabel || item.categoryTitle || item.categoryName);
  if (label) return { ja: resolveJapaneseTitle({ title: label, category }), en: label };
  return { ja: '作品資料', en: 'Archive' };
}
export function resolveJapaneseTitle(item = {}) {
  const supplied = text(item.titleJa || item.japaneseTitle || item.title_jp);
  if (supplied) return supplied;
  const id = text(item.id || item.workId || item.hoverId);
  if (id && JAPANESE_TITLES_BY_ID[id]) return JAPANESE_TITLES_BY_ID[id];
  const title = text(item.title || item.name || item.alt);
  if (!title) return categoryFor(item).ja;
  if (hasJapanese(title)) return title;
  const normalized = normalizeLookup(title);
  if (JAPANESE_TITLES_BY_NAME[normalized]) return JAPANESE_TITLES_BY_NAME[normalized];
  const knownTitle = Object.keys(JAPANESE_TITLES_BY_NAME).find((known) => normalized.includes(known));
  if (knownTitle) return JAPANESE_TITLES_BY_NAME[knownTitle];
  const study = title.match(/\bstudy\s*0?(\d+)\b/i);
  if (study) return \`習作 \${study[1].padStart(2, '0')}\`;
  if (/work\s+in\s+progress/i.test(title)) return '制作中';
  if (/^(untitled|image|archive image)/i.test(title)) return \`\${categoryFor(item).ja}資料\`;
  return categoryFor(item).ja === '作品資料' ? '作品' : \`\${categoryFor(item).ja}資料\`;
}
function makeTextNode(doc, tagName, className, value, lang) {
  const node = doc.createElement(tagName);
  node.className = className;
  node.textContent = text(value);
  if (lang) node.setAttribute('lang', lang);
  return node;
}
function isoDateInTokyo(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Tokyo',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return \`\${values.year}-\${values.month}-\${values.day}\`;
}
export function buildImageHoverLabel(item = {}, doc = globalThis.document) {
  if (!doc || typeof doc.createElement !== 'function') return null;
  const titleEn = text(item.title || item.name || item.alt) || 'Artwork';
  const category = categoryFor(item);
  const titleJa = resolveJapaneseTitle({ ...item, title: titleEn });
  const date = item.date instanceof Date && Number.isFinite(item.date.getTime()) ? item.date : new Date();
  const label = doc.createElement('div');
  label.className = 'eli-hover-label';
  label.setAttribute('aria-hidden', 'true');
  const content = doc.createElement('div');
  content.className = 'eli-hover-label__content';
  const categoryPair = doc.createElement('div');
  categoryPair.className = 'eli-hover-label__category';
  categoryPair.appendChild(makeTextNode(doc, 'span', 'eli-hover-label__category-ja', category.ja, 'ja'));
  categoryPair.appendChild(makeTextNode(doc, 'span', 'eli-hover-label__category-en', category.en, 'en'));
  const titlePair = doc.createElement('div');
  titlePair.className = 'eli-hover-label__title';
  titlePair.appendChild(makeTextNode(doc, 'span', 'eli-hover-label__title-ja', titleJa, 'ja'));
  titlePair.appendChild(makeTextNode(doc, 'span', 'eli-hover-label__title-en', titleEn, 'en'));
  content.appendChild(categoryPair);
  content.appendChild(titlePair);
  const stamp = doc.createElement('aside');
  stamp.className = 'eli-hover-label__stamp';
  stamp.appendChild(makeTextNode(doc, 'span', 'eli-hover-label__signature', 'エリ', 'ja'));
  const dateNode = makeTextNode(doc, 'time', 'eli-hover-label__date', formatJapaneseEraDate(date), 'ja');
  dateNode.setAttribute('datetime', isoDateInTokyo(date));
  stamp.appendChild(dateNode);
  label.appendChild(content);
  label.appendChild(stamp);
  return label;
}
function closestText(image, selectors) {
  const local = image.closest('figure, .img-portfolio, .eli-event-record, .thumbnail');
  for (const selector of selectors) {
    const value = text(local?.querySelector(selector)?.textContent);
    if (value) return value;
  }
  return '';
}
function imageLabelData(image) {
  const pageHeading = text(image.closest('main')?.querySelector('h1.page-header, .archive-page-heading h1, h1')?.textContent);
  const figureCaption = text(image.closest('figure')?.querySelector('figcaption')?.textContent);
  const titleEn = text(image.dataset?.hoverTitle)
    || closestText(image, ['.project-caption h3', 'figcaption', 'h3', 'h2'])
    || figureCaption || text(image.alt) || pageHeading || 'Artwork';
  const categoryEn = text(image.dataset?.hoverCategory)
    || (pageHeading && normalizeLookup(pageHeading) !== normalizeLookup(titleEn) ? pageHeading : '');
  return {
    id: text(image.dataset?.hoverId), title: titleEn,
    titleJa: text(image.dataset?.hoverTitleJa),
    category: text(image.dataset?.hoverCategoryKey),
    categoryLabel: categoryEn, alt: text(image.alt),
  };
}
function observeFrame(frame, image) {
  const update = (width, height) => frame.style?.setProperty(
    '--eli-hover-scale', String(calculateImageLabelScale(width, height)),
  );
  const measure = () => {
    const rect = frame.getBoundingClientRect();
    update(rect.width, rect.height);
  };
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) update(rect.width, rect.height); else measure();
    });
    observer.observe(frame);
  } else {
    measure();
    globalThis.addEventListener?.('resize', measure, { passive: true });
  }
  image.addEventListener?.('load', measure, { once: true });
}
function enhanceImage(image) {
  if (!image || image.closest('.eli-hover-frame')) return false;
  const parent = image.parentNode;
  if (!parent) return false;
  const frame = document.createElement('span');
  frame.className = 'eli-hover-frame';
  frame.setAttribute('data-eli-hover-label', 'true');
  parent.insertBefore(frame, image);
  frame.appendChild(image);
  if (!frame.closest('a')) {
    frame.setAttribute('tabindex', '0');
    frame.setAttribute('role', 'group');
  }
  frame.appendChild(buildImageHoverLabel(imageLabelData(image)));
  observeFrame(frame, image);
  return true;
}
let mutationObserver;
export function enhanceImageHoverLabels(root = globalThis.document) {
  if (!root || typeof root.querySelectorAll !== 'function') return 0;
  const images = [];
  if (root.matches?.(SELECTOR)) images.push(root);
  images.push(...root.querySelectorAll(SELECTOR));
  let enhanced = 0;
  images.forEach((image) => { if (enhanceImage(image)) enhanced += 1; });
  const observeRoot = root.nodeType === 9 ? root.body || root.documentElement : root;
  if (!mutationObserver && observeRoot && typeof MutationObserver === 'function') {
    mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node.nodeType === 1) enhanceImageHoverLabels(node);
      }));
    });
    mutationObserver.observe(observeRoot, { childList: true, subtree: true });
  }
  return enhanced;
}
