/**
 * Art-practice renderer.
 *
 * Keeps established Bootstrap row/grid compositions while routing record
 * normalization and media/text node creation through portfolio-core.js.
 */
import {
  normalizePortfolioItem,
  resolvePortfolioContainer,
  createPortfolioImage,
  createPortfolioImageLink,
  createPortfolioText,
} from "./portfolio-core.js";

export function renderArtPracticeSection(containerId, items) {
  const container = resolvePortfolioContainer(containerId);
  if (!container) return false;
  const entries = Array.isArray(items) ? items : [];
  const previewImageCount = entries.filter((entry) =>
    Boolean(normalizePortfolioItem(entry).image),
  ).length;
  const isPreviewGroup = previewImageCount > 1;
  container.replaceChildren();

  entries.forEach((entry, index) => {
    const item = normalizePortfolioItem(entry);
    const row = createPortfolioText(
      "div",
      "",
      "row align-items-center art-practice-item" +
        (item.image && isPreviewGroup ? " eli-image-preview-group" : ""),
    );
    const imageCol = createPortfolioText("div", "", "col-md-5");
    const image = createPortfolioImageLink(item, {
      imageClass: "img-responsive img-hover",
    });
    if (image) imageCol.appendChild(image);
    const titleCol = createPortfolioText("div", "", "col-md-7");
    if (!item.image || !isPreviewGroup) {
      const heading = createPortfolioText("h3", "");
      if (item.link) {
        const titleLink = createPortfolioText("a", item.title);
        titleLink.href = item.link;
        heading.appendChild(titleLink);
      } else {
        heading.textContent = item.title;
      }
      titleCol.appendChild(heading);
    }
    if (item.description)
      titleCol.appendChild(createPortfolioText("p", item.description));
    row.append(imageCol, titleCol);
    container.appendChild(row);
    if (index < entries.length - 1)
      container.appendChild(document.createElement("hr"));
  });
  return true;
}

/**
 * Photo collection layout with the existing Bootstrap thumbnail vocabulary.
 * Item shape: { src, alt, title?, year?, description? }
 * Options: { columns: 1 | 2 | 3 }
 */
export function renderPhotoCollection(containerId, items, options = {}) {
  const container = resolvePortfolioContainer(containerId);
  if (!container) return false;
  const columns = [1, 2, 3].includes(options.columns) ? options.columns : 3;
  const columnClass = {
    1: "col-md-12",
    2: "col-md-6 col-sm-6",
    3: "col-md-4 col-sm-6",
  }[columns];
  const entries = Array.isArray(items)
    ? items
        .map((entry) => normalizePortfolioItem(entry))
        .filter((entry) => entry.image)
    : [];
  container.replaceChildren();
  const row = createPortfolioText("div", "", "row photo-collection-grid");

  entries.forEach((item) => {
    const column = createPortfolioText("div", "", columnClass + " text-center");
    const figure = createPortfolioText("figure", "", "thumbnail");
    const image = createPortfolioImage(item, { imageClass: "img-responsive" });
    if (image) figure.appendChild(image);
    if (item.title || item.year || item.description) {
      const caption = createPortfolioText("figcaption", "", "caption");
      if (item.title && entries.length <= 1) {
        caption.appendChild(createPortfolioText("h3", item.title));
      }
      if (item.year) {
        caption.appendChild(
          createPortfolioText("small", item.year, "archive-year"),
        );
      }
      if (item.description)
        caption.appendChild(createPortfolioText("p", item.description));
      figure.appendChild(caption);
    }
    column.appendChild(figure);
    row.appendChild(column);
  });
  container.appendChild(row);
  return true;
}
