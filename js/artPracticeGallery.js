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
    const row = createPortfolioText("div", "", "row align-items-center art-practice-item");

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
    if (index < entries.length - 1) container.appendChild(document.createElement("hr"));
  });

  return true;
}
