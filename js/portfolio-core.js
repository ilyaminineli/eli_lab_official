/**
 * Shared record and safe DOM primitives for the legacy portfolio renderers.
 *
 * The public manifest owns content data. These primitives normalize its
 * current fields and historical aliases without replacing page composition.
 */
export function resolvePortfolioContainer(target) {
  if (typeof target === "string") return document.getElementById(target);
  return target && typeof target.replaceChildren === "function" ? target : null;
}

function textValue(value) {
  return value == null ? "" : String(value).trim();
}

function firstText(...values) {
  for (const value of values) {
    const text = textValue(value);
    if (text) return text;
  }
  return "";
}

export function normalizePortfolioItem(work = {}, options = {}) {
  const item = work && typeof work === "object" ? work : {};
  return {
    id: firstText(item.id, item.workId),
    category: firstText(item.category, item.categoryKey),
    titleJa: firstText(item.titleJa, item.japaneseTitle, item.title_jp),
    hoverTitleEn: firstText(item.hoverTitleEn, item.displayTitleEn),
    title: firstText(
      item.title,
      item.name,
      item.alt,
      options.fallbackTitle,
      "Untitled work",
    ),
    // An absent route stays absent. Renderers must not create dead href="#"
    // anchors for incomplete or intentionally unlinked archive records.
    link: firstText(item.route, item.link, item.url),
    image: firstText(
      item.featuredThumbnail,
      item.thumbnail,
      item.imgSrc,
      item.image,
      item.src,
    ),
    alt: firstText(
      item.alt,
      item.imgAlt,
      item.imageAlt,
      item.title,
      options.fallbackAlt,
    ),
    description: firstText(item.description, item.summary),
    year: firstText(item.year, item.dateLabel),
    medium: firstText(item.medium, item.materials, item.format),
  };
}

export function createPortfolioImage(item, options = {}) {
  if (!item || !item.image) return null;
  const image = document.createElement("img");
  image.className = options.imageClass || "img-responsive img-hover";
  image.src = item.image;
  image.alt = item.alt || item.title || "";
  image.loading = options.loading || "lazy";
  image.decoding = "async";
  if (image.dataset) {
    if (item.id) image.dataset.hoverId = item.id;
    if (item.category) image.dataset.hoverCategoryKey = item.category;
    if (item.titleJa) image.dataset.hoverTitleJa = item.titleJa;
    if (item.hoverTitleEn) image.dataset.hoverTitleEn = item.hoverTitleEn;
    if (item.title) image.dataset.hoverTitle = item.title;
  }
  return image;
}

export function createPortfolioImageLink(item, options = {}) {
  const image = createPortfolioImage(item, options);
  if (!image || !item.link) return image;
  const anchor = document.createElement("a");
  anchor.href = item.link;
  anchor.appendChild(image);
  return anchor;
}

export function createPortfolioText(tag, text, className = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = textValue(text);
  return element;
}
