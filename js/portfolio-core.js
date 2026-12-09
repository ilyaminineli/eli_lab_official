/**
 * Shared data and DOM helpers for the legacy portfolio renderers.
 *
 * Keep the existing Bootstrap markup and page-specific composition. This
 * module only standardises how a work record is resolved and how its image
 * link is created.
 */

export function resolvePortfolioContainer(target) {
  if (typeof target === "string") return document.getElementById(target);
  return target && typeof target.appendChild === "function" ? target : null;
}

export function normalizePortfolioItem(work = {}, options = {}) {
  const item = work && typeof work === "object" ? work : {};
  return {
    title:
      item.title ||
      item.name ||
      item.alt ||
      options.fallbackTitle ||
      "Untitled work",
    link: item.route || item.link || item.url || "#",
    image:
      item.featuredThumbnail ||
      item.thumbnail ||
      item.imgSrc ||
      item.image ||
      "",
    alt: item.alt || item.imgAlt || item.title || options.fallbackAlt || "",
    description: item.description || "",
    year: item.year || "",
    medium: item.medium || item.materials || "",
  };
}

export function createPortfolioImageLink(item, options = {}) {
  const anchor = document.createElement("a");
  anchor.href = item.link || "#";

  const image = document.createElement("img");
  image.className = options.imageClass || "img-responsive img-hover";
  if (item.image) image.src = item.image;
  image.alt = item.alt || item.title || "";
  image.loading = "lazy";
  image.decoding = "async";

  anchor.appendChild(image);
  return anchor;
}

export function createPortfolioText(tag, text, className = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text == null ? "" : String(text);
  return element;
}
