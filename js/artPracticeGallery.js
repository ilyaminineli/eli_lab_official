/**
 * Art-practice renderer.
 *
 * Keeps the established horizontal image/title row layout while sharing
 * record normalization and image handling with the other NXT renderers.
 */
import {
  normalizePortfolioItem,
  resolvePortfolioContainer,
  createPortfolioImageLink,
  createPortfolioText,
} from "./portfolio-core.js";

export function renderArtPracticeSection(containerId, items) {
  const container = resolvePortfolioContainer(containerId);
  if (!container) return false;

  const entries = Array.isArray(items) ? items : [];
  container.replaceChildren();

  entries.forEach((entry, index) => {
    const item = normalizePortfolioItem(entry);
    const row = createPortfolioText(
      "div",
      "",
      "row align-items-center art-practice-item",
    );

    const imageCol = createPortfolioText("div", "", "col-md-5");
    imageCol.appendChild(createPortfolioImageLink(item));

    const titleCol = createPortfolioText("div", "", "col-md-7");
    const heading = createPortfolioText("h3", "");
    const titleLink = createPortfolioText("a", item.title);
    titleLink.href = item.link;
    heading.appendChild(titleLink);
    titleCol.appendChild(heading);

    if (item.description) {
      titleCol.appendChild(createPortfolioText("p", item.description));
    }

    row.append(imageCol, titleCol);
    container.appendChild(row);
    if (index < entries.length - 1)
      container.appendChild(document.createElement("hr"));
  });

  return true;
}

/**
 * Render a photographic collection using the site's existing Bootstrap
 * thumbnail/grid vocabulary. Page-specific image lists stay with each page;
 * layout, semantics and loading behaviour are shared.
 *
 * Item shape: { src, alt, title?, year?, description? }
 * Options: { columns: 1 | 2 | 3 }
 */
export function renderPhotoCollection(containerId, items, options = {}) {
  const container =
    typeof containerId === "string"
      ? document.getElementById(containerId)
      : containerId;
  if (!container) return false;

  const columns = [1, 2, 3].includes(options.columns) ? options.columns : 3;
  const columnClass = {
    1: "col-md-12",
    2: "col-md-6 col-sm-6",
    3: "col-md-4 col-sm-6",
  }[columns];
  const entries = Array.isArray(items) ? items.filter((item) => item?.src) : [];

  container.replaceChildren();
  const row = document.createElement("div");
  row.className = "row photo-collection-grid";

  entries.forEach((item) => {
    const column = document.createElement("div");
    column.className = columnClass + " text-center";

    const figure = document.createElement("figure");
    figure.className = "thumbnail";

    const image = document.createElement("img");
    image.className = "img-responsive";
    image.src = item.src;
    image.alt = item.alt || item.title || "";
    image.loading = "lazy";
    image.decoding = "async";
    figure.appendChild(image);

    if (item.title || item.year || item.description) {
      const caption = document.createElement("figcaption");
      caption.className = "caption";

      if (item.title) {
        const heading = document.createElement("h3");
        heading.textContent = item.title;
        if (item.year) {
          const year = document.createElement("small");
          year.textContent = item.year;
          heading.appendChild(document.createElement("br"));
          heading.appendChild(year);
        }
        caption.appendChild(heading);
      }

      if (item.description) {
        const description = document.createElement("p");
        description.textContent = item.description;
        caption.appendChild(description);
      }

      figure.appendChild(caption);
    }

    column.appendChild(figure);
    row.appendChild(column);
  });

  container.appendChild(row);
  return true;
}
