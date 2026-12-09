const JAPANESE_TITLES_BY_ID = Object.freeze({
  bogorodskoe: "ボゴロツコエ",
  "daly-syndrome": "デイリー・シンドローム",
  "ewp-project": "EWPプロジェクト",
  "get-hit-below": "ゲット・ヒット・ビロウ",
  "last-day-kasane-teto": "重音テトの最後の日",
  "triple-baka": "トリプルバカ",
  "yama-ha-oboeteiru": "山は覚えている",
  "eli-audio": "エリラボ",
  geztalt: "ゲツタルト",
  "shiawase-ga-kowai": "しあわせがこわい",
  "someones-voice": "だれかの声",
  tanerlach: "タネルラッハ",
  "inorganic-structures-recycling": "無機構造物のリサイクル",
  "lab-announcement-3": "ラボ・アナウンスメント 3",
  "geztalt-interview": "中刄长下 — ゲツタルト・インタビュー",
  belial: "ベリアル",
  metaliminal: "メタリミナル",
  outsider: "アウトサイダー",
  sleepdom: "スリープダム",
  "night-mafia": "ナイト・マフィア",
  "desolation-odyssey": "デソレーション・オデッセイ",
  elysium: "エリュシオン",
  "semi-spatial-apartment": "セミ・スペーシャル・アパートメント",
  "3d-essentials": "3D基本",
  "painting-archive": "ペインティング・スタディーズ",
  "mixed-technique-archive": "ミックスト・テクニック",
  "single-photographs": "シングル・フォトグラフズ",
  autoportrait: "自画像",
  portraits: "肖像",
  unreal: "非現実",
  "installations-archive": "インスタレーション",
  "serial-experiments-lens": "レンズの連続実験",
  "serial-experiments-lens-set-one": "レンズの連続実験：セット1",
  "uncanny-bar": "不気味なバー",
  "concert-at-la": "LAでのコンサート",
  "no-skin": "ノー・スキン",
  "pacansky-ballet": "パツァンスキー・バレエ",
  orthofuture: "オルソフューチャー",
  "london-hello": "ロンドン・ハロー",
  "jewish-gift-drawing-collection": "ユダヤ基金への贈り物",
  "meatpacking-biennale-part-1": "ミートパッキング・ビエンナーレ 第1部",
});

const JAPANESE_TITLES_BY_NAME = Object.freeze({
  "3d essentials": "3D基本",
  "triple baka": "トリプルバカ",
  elysium: "エリュシオン",
  "eli lab": "エリラボ",
  "eli lab ilya minin": "エリラボ",
  "semi-spatial apartment": "セミ・スペーシャル・アパートメント",
  "painting studies": "ペインティング・スタディーズ",
  "mixed technique": "ミックスト・テクニック",
  "single photographs": "シングル・フォトグラフズ",
  autoportrait: "自画像",
  portraits: "肖像",
  unreal: "非現実",
  installations: "インスタレーション",
  "serial experiments lens": "レンズの連続実験",
  "uncanny bar": "不気味なバー",
  "concert at la": "LAでのコンサート",
  "no skin": "ノー・スキン",
  "pacansky ballet": "パツァンスキー・バレエ",
  orthofuture: "オルソフューチャー",
  "london hello": "ロンドン・ハロー",
  "a gift to a jewish fund": "ユダヤ基金への贈り物",
  "meatpacking biennale": "ミートパッキング・ビエンナーレ",
  "animation video art": "映像・アニメーション",
  "moving image animation": "映像・アニメーション",
  "artwork physical practice": "アートワーク・身体表現",
  "physical practice": "身体表現",
  "sound music": "音声・音楽",
  "cgi 3d": "CGI・3D",
  collaborations: "共同制作",
  "interactive projects": "対話型企画",
  "interactive systems": "対話型企画",
  performance: "性能",
  performances: "性能",
  games: "ゲーム",
});
const KATAKANA_WORDS = Object.freeze({
  animation: "アニメーション",
  artwork: "アートワーク",
  archive: "アーカイブ",
  apartment: "アパートメント",
  below: "ビロウ",
  bar: "バー",
  biennale: "ビエンナーレ",
  collaboration: "コラボレーション",
  concert: "コンサート",
  day: "デイ",
  design: "デザイン",
  desolation: "デソレーション",
  drawing: "ドローイング",
  essentials: "エッセンシャルズ",
  experimental: "エクスペリメンタル",
  experiments: "エクスペリメンツ",
  future: "フューチャー",
  game: "ゲーム",
  games: "ゲーム",
  geztalt: "ゲツタルト",
  hello: "ハロー",
  hit: "ヒット",
  interactive: "インタラクティブ",
  installation: "インスタレーション",
  installations: "インスタレーション",
  lens: "レンズ",
  london: "ロンドン",
  mafia: "マフィア",
  meatpacking: "ミートパッキング",
  metaliminal: "メタリミナル",
  mixed: "ミックスド",
  music: "ミュージック",
  night: "ナイト",
  no: "ノー",
  orthofuture: "オルソフューチャー",
  outsider: "アウトサイダー",
  painting: "ペインティング",
  part: "パート",
  performance: "パフォーマンス",
  photo: "フォト",
  photographs: "フォトグラフズ",
  project: "プロジェクト",
  portraits: "ポートレート",
  recycling: "リサイクリング",
  semi: "セミ",
  syndrome: "シンドローム",
  serial: "シリアル",
  single: "シングル",
  skin: "スキン",
  sleepdom: "スリープダム",
  spatial: "スペーシャル",
  studies: "スタディーズ",
  study: "スタディ",
  technique: "テクニック",
  unreal: "アンリアル",
  unlisted: "アンリステッド",
  video: "ビデオ",
});
const CATEGORY_TITLES_JA = Object.freeze({
  animation: "映像・アニメーション",
  audio: "音声・音楽",
  "audio-release": "音源作品",
  interview: "インタビュー作品",
  interactive: "対話型企画",
  games: "ゲーム",
  cgi: "CGI・3D",
  drawing: "ドローイング作品",
  painting: "絵画作品",
  "mixed-media": "ミクストメディア作品",
  photography: "写真作品",
  installation: "インスタレーション作品",
  "live-event": "ライブイベント",
  performance: "性能",
  collaboration: "共同制作",
});

const IMAGE_SELECTOR = [
  ".img-portfolio img",
  ".eli-image-preview-group img",
  ".carousel-inner > .item > img",
  ".carousel-inner > .item > a > img",
  ".eli-image-archive img",
  ".photo-collection-grid img",
  ".row .thumbnail img.img-responsive",
  "img[data-eli-image-replacement]",
].join(", ");

export const IMAGE_LABEL_SCALE_PRESETS = Object.freeze({
  "600x300": 0.6122448979591837,
  "700x450": 0.9183673469387755,
  "750x450": 0.9183673469387755,
  "750x500": 1.0135135135135136,
  "900x300": 0.6122448979591837,
});

export const IMAGE_LABEL_SIZE_PRESETS = Object.freeze({
  "600x300": Object.freeze({ width: 600, height: 300, aspectRatio: 2 }),
  "700x450": Object.freeze({ width: 700, height: 450, aspectRatio: 700 / 450 }),
  "750x450": Object.freeze({ width: 750, height: 450, aspectRatio: 750 / 450 }),
  "750x500": Object.freeze({ width: 750, height: 500, aspectRatio: 1.5 }),
  "900x300": Object.freeze({ width: 900, height: 300, aspectRatio: 3 }),
});

export function resolveImageLabelSizePreset(width, height, preferredSize = "") {
  const preferred = String(preferredSize || "");
  if (
    Object.prototype.hasOwnProperty.call(IMAGE_LABEL_SIZE_PRESETS, preferred)
  ) {
    return preferred;
  }

  const renderedWidth = Number(width);
  const renderedHeight = Number(height);
  if (
    !Number.isFinite(renderedWidth) ||
    !Number.isFinite(renderedHeight) ||
    renderedWidth <= 0 ||
    renderedHeight <= 0
  )
    return "750x500";

  const ratio = renderedWidth / renderedHeight;
  return Object.entries(IMAGE_LABEL_SIZE_PRESETS).reduce(
    (closest, [key, preset]) => {
      const distance = Math.abs(Math.log(ratio / preset.aspectRatio));
      return distance < closest.distance ? { key, distance } : closest;
    },
    { key: "750x500", distance: Infinity },
  ).key;
}

export function getImageReplacementType(image) {
  if (!image || typeof image.closest !== "function") return "";
  if (image.matches?.("[data-eli-image-replacement]")) return "explicit";
  if (image.closest(".img-portfolio")) return "portfolio-preview";
  if (image.closest(".eli-image-preview-group")) return "preview-group";

  const carousel = image.closest(".carousel-inner");
  if (carousel && carousel.querySelectorAll?.(".item").length > 1)
    return "carousel";

  const archive = image.closest(".eli-image-archive");
  if (
    archive &&
    archive.querySelectorAll?.(".eli-image-archive-item").length > 1
  )
    return "archive-gallery";

  const collection = image.closest(".photo-collection-grid");
  if (collection && collection.querySelectorAll?.("figure").length > 1)
    return "photo-collection";

  const row = image.closest(".row");
  if (row && row.querySelectorAll?.(".thumbnail img.img-responsive").length > 1)
    return "thumbnail-gallery";

  return "";
}

function text(value) {
  return value == null ? "" : String(value).trim();
}

function firstText() {
  for (const value of arguments) {
    const candidate = text(value);
    if (candidate) return candidate;
  }
  return "";
}

function normalizeTitle(value) {
  return text(value)
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function containsJapanese(value) {
  return /[\u3040-\u30ff\u3400-\u9fff]/u.test(text(value));
}

export function calculateImageLabelScale(width, height) {
  const renderedWidth = Number(width);
  const renderedHeight = Number(height);
  if (
    !Number.isFinite(renderedWidth) ||
    !Number.isFinite(renderedHeight) ||
    renderedWidth <= 0 ||
    renderedHeight <= 0
  )
    return 1;

  const roundedWidth = Math.round(renderedWidth);
  const roundedHeight = Math.round(renderedHeight);
  const preset = IMAGE_LABEL_SCALE_PRESETS[roundedWidth + "x" + roundedHeight];

  if (
    preset &&
    Math.abs(renderedWidth - roundedWidth) < 1 &&
    Math.abs(renderedHeight - roundedHeight) < 1
  )
    return preset;

  const fittedScale = Math.min(renderedWidth / 740, renderedHeight / 490);
  return Number(Math.min(2.5, Math.max(0.15, fittedScale)).toFixed(3));
}

/**
 * One content-fit factor for both language lines. The Japanese and English
 * title remain a single typographic unit and never receive separate scales.
 */
export function calculateBilingualTitleFitScale(
  japaneseWidth,
  englishWidth,
  availableWidth = 386,
) {
  const requiredWidth = Math.max(
    Number(japaneseWidth) || 0,
    Number(englishWidth) || 0,
  );
  const available = Number(availableWidth);
  if (
    !Number.isFinite(requiredWidth) ||
    !Number.isFinite(available) ||
    requiredWidth <= 0 ||
    available <= 0
  )
    return 1;
  return Number(Math.min(1, available / requiredWidth).toFixed(3));
}

export function formatJapaneseEraDate(date) {
  const safeDate =
    date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date();

  const parts = new Intl.DateTimeFormat("ja-JP-u-ca-japanese", {
    era: "long",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tokyo",
  }).formatToParts(safeDate);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return (
    (values.era || "令和") +
    (values.year || "") +
    "年" +
    (values.month || "") +
    "月" +
    (values.day || "") +
    "日"
  );
}

function japaneseFallback(item) {
  const category = text(item.category).toLowerCase();
  return CATEGORY_TITLES_JA[category] || "作品資料";
}

const KANA_SYLLABLES = Object.freeze({
  kya: "キャ",
  kyi: "キィ",
  kyu: "キュ",
  kye: "キェ",
  kyo: "キョ",
  gya: "ギャ",
  gyu: "ギュ",
  gyo: "ギョ",
  sha: "シャ",
  shu: "シュ",
  sho: "ショ",
  ja: "ジャ",
  ju: "ジュ",
  jo: "ジョ",
  cha: "チャ",
  chu: "チュ",
  cho: "チョ",
  nya: "ニャ",
  nyu: "ニュ",
  nyo: "ニョ",
  hya: "ヒャ",
  hyu: "ヒュ",
  hyo: "ヒョ",
  mya: "ミャ",
  myu: "ミュ",
  myo: "ミョ",
  rya: "リャ",
  ryu: "リュ",
  ryo: "リョ",
  fa: "ファ",
  fi: "フィ",
  fe: "フェ",
  fo: "フォ",
  va: "ヴァ",
  vi: "ヴィ",
  vu: "ヴ",
  ve: "ヴェ",
  vo: "ヴォ",
  tsu: "ツ",
  shi: "シ",
  chi: "チ",
  dzu: "ヅ",
  ka: "カ",
  ki: "キ",
  ku: "ク",
  ke: "ケ",
  ko: "コ",
  ga: "ガ",
  gi: "ギ",
  gu: "グ",
  ge: "ゲ",
  go: "ゴ",
  sa: "サ",
  si: "シ",
  su: "ス",
  se: "セ",
  so: "ソ",
  za: "ザ",
  zi: "ジ",
  zu: "ズ",
  ze: "ゼ",
  zo: "ゾ",
  ta: "タ",
  ti: "ティ",
  tu: "トゥ",
  te: "テ",
  to: "ト",
  da: "ダ",
  di: "ディ",
  du: "ドゥ",
  de: "デ",
  do: "ド",
  na: "ナ",
  ni: "ニ",
  nu: "ヌ",
  ne: "ネ",
  no: "ノ",
  ha: "ハ",
  hi: "ヒ",
  hu: "フ",
  he: "ヘ",
  ho: "ホ",
  ba: "バ",
  bi: "ビ",
  bu: "ブ",
  be: "ベ",
  bo: "ボ",
  pa: "パ",
  pi: "ピ",
  pu: "プ",
  pe: "ペ",
  po: "ポ",
  ma: "マ",
  mi: "ミ",
  mu: "ム",
  me: "メ",
  mo: "モ",
  ya: "ヤ",
  yu: "ユ",
  yo: "ヨ",
  ra: "ラ",
  ri: "リ",
  ru: "ル",
  re: "レ",
  ro: "ロ",
  wa: "ワ",
  wi: "ウィ",
  we: "ウェ",
  wo: "ウォ",
  a: "ア",
  i: "イ",
  u: "ウ",
  e: "エ",
  o: "オ",
  n: "ン",
});

function romanToKatakana(value) {
  let input = text(value).toLowerCase().replace(/l/g, "r");
  input = input
    .replace(/tion\b/g, "shon")
    .replace(/sion\b/g, "jon")
    .replace(/tch/g, "ch")
    .replace(/ph/g, "f")
    .replace(/qu/g, "ku")
    .replace(/th/g, "s")
    .replace(/ck/g, "k")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/ou/g, "au")
    .replace(/ow\b/g, "au")
    .replace(/y\b/g, "i");

  let result = "";
  while (input.length) {
    if (
      input.length > 1 &&
      input[0] === input[1] &&
      /[bcdfghjklmpqrstvwxyz]/.test(input[0])
    ) {
      result += "ッ";
      input = input.slice(1);
      continue;
    }
    if (
      input[0] === "n" &&
      (input.length === 1 || !/[aiueoy]/.test(input[1]))
    ) {
      result += "ン";
      input = input.slice(1);
      continue;
    }
    let matched = "";
    for (const size of [3, 2, 1]) {
      const candidate = input.slice(0, size);
      if (KANA_SYLLABLES[candidate]) {
        matched = candidate;
        break;
      }
    }
    if (matched) {
      result += KANA_SYLLABLES[matched];
      input = input.slice(matched.length);
      continue;
    }
    const consonant = input[0];
    result += KANA_SYLLABLES[consonant + "u"] || "ウ";
    input = input.slice(1);
  }
  return result;
}

export function resolveJapaneseTitle(item) {
  const record = item && typeof item === "object" ? item : {};
  const supplied = firstText(
    record.titleJa,
    record.japaneseTitle,
    record.title_jp,
  );
  if (supplied) return supplied;

  const id = firstText(record.id, record.workId, record.hoverId);
  if (id && JAPANESE_TITLES_BY_ID[id]) return JAPANESE_TITLES_BY_ID[id];

  const title = firstText(record.title, record.name);
  if (!title) return japaneseFallback(record);
  if (containsJapanese(title)) return title;

  const normalized = normalizeTitle(title);
  if (JAPANESE_TITLES_BY_NAME[normalized])
    return JAPANESE_TITLES_BY_NAME[normalized];

  const matchingTitle = Object.keys(JAPANESE_TITLES_BY_NAME).find((candidate) =>
    normalized.includes(candidate),
  );
  if (matchingTitle) return JAPANESE_TITLES_BY_NAME[matchingTitle];

  const study = title.match(/\bstudy\s*0?(\d+)\b/i);
  if (study) return "習作 " + study[1].padStart(2, "0");
  if (/work\s+in\s+progress/i.test(title)) return "制作中";

  return title.replace(/[A-Za-z]+/g, (word) => {
    const key = word.toLowerCase();
    if (KATAKANA_WORDS[key]) return KATAKANA_WORDS[key];
    // Approximate unlisted Latin words phonetically in katakana. Curated
    // aliases above take precedence whenever a title has an established reading.
    return romanToKatakana(word);
  });
}

function makeTextNode(doc, tagName, className, value, language) {
  const node = doc.createElement(tagName);
  node.className = className;
  node.textContent = text(value);
  if (language) node.setAttribute("lang", language);
  node.setAttribute("data-hover-line", "true");
  return node;
}

function dateInTokyo(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tokyo",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return values.year + "-" + values.month + "-" + values.day;
}

function makeTitleLine(doc, className, value, language) {
  const line = doc.createElement("span");
  line.className = className;
  line.setAttribute("lang", language);
  line.setAttribute("data-hover-line", "true");
  const textNode = doc.createElement("span");
  textNode.className = "eli-hover-label__line-text";
  textNode.textContent = text(value);
  line.appendChild(textNode);
  return line;
}

function makeDatePart(doc, className, value) {
  const part = doc.createElement("span");
  part.className = className;
  part.textContent = text(value);
  part.setAttribute("lang", "ja");
  return part;
}

function getJapaneseEraDateParts(date) {
  const parts = new Intl.DateTimeFormat("ja-JP-u-ca-japanese", {
    era: "long",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tokyo",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return {
    era: values.era || "令和",
    year: values.year || "",
    month: values.month || "",
    day: values.day || "",
  };
}

export function buildImageHoverLabel(item, doc) {
  const record = item && typeof item === "object" ? item : {};
  const documentRef = doc || globalThis.document;
  if (!documentRef || typeof documentRef.createElement !== "function")
    return null;

  const titleEn = firstText(
    record.hoverTitleEn,
    record.displayTitleEn,
    record.title,
    record.name,
    record.alt,
    "Artwork",
  );
  const titleJa = resolveJapaneseTitle(
    Object.assign({}, record, { title: titleEn }),
  );
  const date =
    record.date instanceof Date && Number.isFinite(record.date.getTime())
      ? record.date
      : new Date();
  const dateParts = getJapaneseEraDateParts(date);

  const label = documentRef.createElement("span");
  label.className = "eli-hover-label";
  label.setAttribute("role", "img");
  label.setAttribute("aria-label", titleJa + " / " + titleEn);

  const canvas = documentRef.createElement("span");
  canvas.className = "eli-hover-label__canvas";

  const posterFrame = documentRef.createElement("span");
  posterFrame.className = "eli-hover-label__frame";

  const titleGroup = documentRef.createElement("span");
  titleGroup.className = "eli-hover-label__title-group";

  const bilingualTitle = documentRef.createElement("span");
  bilingualTitle.className = "eli-hover-label__bilingual-title";
  bilingualTitle.appendChild(
    makeTitleLine(documentRef, "eli-hover-label__title-ja", titleJa, "ja"),
  );
  bilingualTitle.appendChild(
    makeTitleLine(documentRef, "eli-hover-label__subtitle-en", titleEn, "en"),
  );

  const stamp = documentRef.createElement("span");
  stamp.className = "eli-hover-label__stamp";
  stamp.appendChild(
    makeTextNode(
      documentRef,
      "span",
      "eli-hover-label__signature-エ",
      "エ",
      "ja",
    ),
  );
  stamp.appendChild(
    makeTextNode(
      documentRef,
      "span",
      "eli-hover-label__signature-リ",
      "リ",
      "ja",
    ),
  );

  const dateNode = documentRef.createElement("time");
  dateNode.className = "eli-hover-label__date";
  dateNode.setAttribute("lang", "ja");
  dateNode.setAttribute("datetime", dateInTokyo(date));
  dateNode.setAttribute(
    "aria-label",
    dateParts.era +
      dateParts.year +
      "年" +
      dateParts.month +
      "月" +
      dateParts.day +
      "日",
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-era", dateParts.era),
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-year", dateParts.year),
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-year-unit", "年"),
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-month", dateParts.month),
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-month-unit", "月"),
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-day", dateParts.day),
  );
  dateNode.appendChild(
    makeDatePart(documentRef, "eli-hover-label__date-day-unit", "日"),
  );
  stamp.appendChild(dateNode);

  titleGroup.appendChild(bilingualTitle);
  titleGroup.appendChild(stamp);
  posterFrame.appendChild(titleGroup);
  canvas.appendChild(posterFrame);
  label.appendChild(canvas);
  return label;
}

function compactHoverTitle(value) {
  return text(value)
    .replace(/\s+by\s+.+$/i, "")
    .replace(/\s*\((?:19|20)\d{2}(?:[–—-](?:19|20)\d{2})?\)\s*$/, "")
    .replace(/\s*[|—–]\s*(?:game|animation|audio|artwork)?\s*archive.*$/i, "")
    .replace(
      /\s+(?:cgi(?:\s*\/\s*3d)?|3d|animation|installation|music video|album cover|photographic series|photo series|preview|study)(?:\s+(?:preview|study|work))?$/i,
      "",
    )
    .trim();
}

export function isGeneratedImageAlt(value) {
  const alt = text(value);
  return (
    /\bimage\s*\d+$/i.test(alt) ||
    /^(?:animation preview|archive preview|project preview)$/i.test(alt)
  );
}

function readText(root, selectors) {
  if (!root || typeof root.querySelector !== "function") return "";
  for (const selector of selectors) {
    const value = text(root.querySelector(selector)?.textContent);
    if (value) return value;
  }
  return "";
}

function titleFromLinkedRoute(image) {
  const anchor = image.closest("a[href]");
  const href = text(anchor?.getAttribute("href") || anchor?.href);
  if (!href) return "";
  let leaf = href.split(/[?#]/, 1)[0].split("/").pop() || "";
  try {
    leaf = decodeURIComponent(leaf);
  } catch {}
  leaf = leaf.replace(/\.html?$/i, "").replace(/[()]/g, " ");
  leaf = leaf.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return leaf
    ? leaf.replace(/\b\w/g, (character) => character.toUpperCase())
    : "";
}

function imageLabelData(image) {
  const main = image.closest("main");
  const pageHeading = readText(main, [
    ".archive-page-heading h1",
    "h1.page-header",
    "h1",
  ]);
  const card = image.closest(".img-portfolio");
  const archiveItem = image.closest(".eli-image-archive-item");
  const figure = image.closest("figure");

  let rawTitle = firstText(
    image.dataset && image.dataset.hoverTitleEn,
    image.dataset && image.dataset.hoverTitle,
  );
  if (!rawTitle && card)
    rawTitle = readText(card, [".project-caption h3", "h3", "h2"]);
  if (!rawTitle && archiveItem)
    rawTitle = readText(archiveItem, ["h3", "h2", "figcaption"]);
  if (!rawTitle && figure)
    rawTitle = readText(figure, ["figcaption h3", "h3", "h2", "figcaption"]);

  const carouselSlide = image.closest(".carousel-inner > .item");
  const altText = text(image.alt);
  if (!rawTitle && carouselSlide && pageHeading) rawTitle = pageHeading;
  if (!rawTitle && altText && !isGeneratedImageAlt(altText)) rawTitle = altText;
  if (!rawTitle) rawTitle = titleFromLinkedRoute(image);
  if (!rawTitle) {
    rawTitle = firstText(
      pageHeading,
      image.getAttribute && image.getAttribute("data-title"),
      image.title,
      document.title,
      "Artwork",
    );
  }

  const titleEn = compactHoverTitle(rawTitle) || rawTitle;
  return {
    id: firstText(
      image.dataset && image.dataset.hoverId,
      main && main.dataset && main.dataset.workId,
    ),
    category: firstText(
      image.dataset && image.dataset.hoverCategoryKey,
      main && main.dataset && main.dataset.workCategory,
    ),
    title: titleEn,
    hoverTitleEn: firstText(
      image.dataset && image.dataset.hoverTitleEn,
      titleEn,
    ),
    titleJa: firstText(
      image.dataset && image.dataset.hoverTitleJa,
      main && main.dataset && main.dataset.workTitleJa,
    ),
    date: new Date(),
  };
}

function fitBilingualTitle(label) {
  const bilingualTitle = label?.querySelector?.(
    ".eli-hover-label__bilingual-title",
  );
  if (!bilingualTitle || typeof bilingualTitle.querySelectorAll !== "function")
    return;

  const lines = Array.from(
    bilingualTitle.querySelectorAll(".eli-hover-label__line-text"),
  );
  if (lines.length < 2) return;

  const japaneseWidth = lines[0].scrollWidth || 0;
  const englishWidth = lines[1].scrollWidth || 0;
  const availableWidth = bilingualTitle.clientWidth || 386;
  const fitScale = calculateBilingualTitleFitScale(
    japaneseWidth,
    englishWidth,
    availableWidth,
  );
  bilingualTitle.style.setProperty("--eli-title-fit-scale", String(fitScale));
}

function observeFrame(frame, label, image, updatePreset) {
  const measure = (width, height) => {
    const rect = frame.getBoundingClientRect();
    const renderedWidth = Number(width) || rect.width;
    const renderedHeight = Number(height) || rect.height;
    const scale = calculateImageLabelScale(renderedWidth, renderedHeight);
    frame.style.setProperty("--eli-image-scale", String(scale));
    fitBilingualTitle(label);
  };

  // Paint the fitted composition immediately, then keep both shared scales current.
  measure(0, 0);

  if (typeof globalThis.ResizeObserver === "function") {
    const observer = new globalThis.ResizeObserver((entries) => {
      const rect = entries[0] && entries[0].contentRect;
      if (rect) measure(rect.width, rect.height);
      else measure(0, 0);
    });
    observer.observe(frame);
  } else {
    globalThis.addEventListener &&
      globalThis.addEventListener("resize", () => measure(0, 0), {
        passive: true,
      });
  }

  image.addEventListener &&
    image.addEventListener(
      "load",
      () => {
        if (typeof updatePreset === "function") updatePreset();
        measure(0, 0);
      },
      { once: true },
    );
  if (
    globalThis.document &&
    globalThis.document.fonts &&
    globalThis.document.fonts.ready
  ) {
    globalThis.document.fonts.ready.then(() => measure(0, 0));
  }
}

function enhanceImage(image) {
  const replacementType = getImageReplacementType(image);
  if (
    !image ||
    !replacementType ||
    image.closest(".eli-hover-frame") ||
    !image.parentNode
  )
    return false;

  const parent = image.parentNode;
  const link = image.closest("a");
  if (link && link.classList) link.classList.add("eli-hover-link");

  const frame = document.createElement("span");
  frame.className = "eli-hover-frame";
  frame.setAttribute("data-eli-hover-frame", "true");
  parent.insertBefore(frame, image);
  frame.appendChild(image);

  const explicitSize = image.dataset && image.dataset.eliPreviewSize;
  const updatePreset = () => {
    const defaultSize =
      replacementType === "portfolio-preview" ? "750x500" : "";
    const sizeKey = resolveImageLabelSizePreset(
      image.naturalWidth || image.width,
      image.naturalHeight || image.height,
      explicitSize || defaultSize,
    );
    const preset = IMAGE_LABEL_SIZE_PRESETS[sizeKey];
    frame.dataset.eliPreviewSize = sizeKey;
    frame.style.setProperty("--eli-preview-width", preset.width + "px");
    frame.style.setProperty(
      "--eli-preview-aspect",
      preset.width + " / " + preset.height,
    );
  };
  updatePreset();

  const label = buildImageHoverLabel(imageLabelData(image), document);
  if (label) frame.appendChild(label);
  observeFrame(frame, label, image, updatePreset);
  return true;
}

let mutationObserver;

export function enhanceImageHoverLabels(root) {
  const scope = root || globalThis.document;
  if (!scope || typeof scope.querySelectorAll !== "function") return 0;

  const images = [];
  if (scope.matches && scope.matches(IMAGE_SELECTOR)) images.push(scope);
  images.push(...scope.querySelectorAll(IMAGE_SELECTOR));

  let enhanced = 0;
  images.forEach((image) => {
    if (enhanceImage(image)) enhanced += 1;
  });

  const observeRoot =
    scope.nodeType === 9 ? scope.body || scope.documentElement : scope;

  if (
    !mutationObserver &&
    observeRoot &&
    typeof globalThis.MutationObserver === "function"
  ) {
    mutationObserver = new globalThis.MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === 1) enhanceImageHoverLabels(node);
        });
      });
    });
    mutationObserver.observe(observeRoot, { childList: true, subtree: true });
  }

  return enhanced;
}
