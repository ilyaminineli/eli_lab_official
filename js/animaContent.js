/**
 * Legacy-compatible wide-row renderer for animation and video-art indexes.
 * It shares record and image helpers with the other NXT renderers while
 * retaining the existing 7/5 Bootstrap row composition.
 */
import {
  normalizePortfolioItem,
  resolvePortfolioContainer,
  createPortfolioImageLink,
  createPortfolioText,
} from "./portfolio-core.js";

export function createArtContent(artworks, containerId) {
  const container = resolvePortfolioContainer(containerId);
  if (!container) return false;

  const items = Array.isArray(artworks) ? artworks : [];
  container.replaceChildren();

  items.forEach((entry, index) => {
    const item = normalizePortfolioItem(entry, {
      fallbackAlt: "Animation preview",
    });
    const row = createPortfolioText(
      "section",
      "",
      "row animation-work-row" + (items.length > 1 ? " eli-image-preview-group" : ""),
    );

    const imageCol = createPortfolioText("div", "", "col-md-7");
    const image = createPortfolioImageLink(item);
    if (image) imageCol.appendChild(image);

    const textCol = createPortfolioText("div", "", "col-md-5");
    if (items.length <= 1) {
      textCol.appendChild(createPortfolioText("h3", item.title));
    }
    if (item.description)
      textCol.appendChild(createPortfolioText("p", item.description));

    row.append(imageCol, textCol);
    container.appendChild(row);
    if (index < items.length - 1)
      container.appendChild(document.createElement("hr"));
  });

  return true;
}
