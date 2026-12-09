/**
 * Shared work-card renderer for directory and collection pages.
 *
 * The public manifest owns content data; this module owns the presentation.
 * Legacy callers can continue passing {link, imgSrc, alt} objects.
 */
import {
  normalizePortfolioItem,
  resolvePortfolioContainer,
  createPortfolioImageLink,
  createPortfolioText,
} from "./portfolio-core.js";

function renderWorkCard(work, options = {}) {
  const item = normalizePortfolioItem(work);
  const columns = [2, 3, 4].includes(Number(options.columns))
    ? Number(options.columns)
    : 3;
  const columnClass = {
    2: "col-md-6 col-sm-6 img-portfolio",
    3: "col-md-4 col-sm-6 img-portfolio",
    4: "col-md-3 col-sm-6 img-portfolio",
  }[columns];
  const column = createPortfolioText("div", "", columnClass);
  const image = createPortfolioImageLink(item, {
    imageClass: "img-responsive img-portfolio-image img-hover",
  });
  const previewImage = image?.tagName === "IMG" ? image : image?.children?.[0];
  if (previewImage?.dataset) {
    previewImage.dataset.eliImageReplacement = "true";
    previewImage.dataset.eliPreviewSize = "750x500";
  }
  if (image) column.appendChild(image);

  if (
    options.showCaptions !== false &&
    (item.description || (!item.image && item.title))
  ) {
    const caption = createPortfolioText("div", "", "project-caption");
    if (!item.image && item.title) {
      caption.appendChild(createPortfolioText("h3", item.title));
    }
    if (item.description) {
      caption.appendChild(
        createPortfolioText("p", item.description, "project-description"),
      );
    }
    column.appendChild(caption);
  }
  return column;
}

/**
 * Render a list into a target element or its ID.
 * Options: columns (2, 3 or 4), showCaptions, description, emptyMessage.
 */
export function createPortfolio(
  projectItems,
  containerId,
  heading = "Selected Projects",
  options = {},
) {
  const container = resolvePortfolioContainer(containerId);
  if (!container) return false;
  const items = Array.isArray(projectItems) ? projectItems : [];
  container.replaceChildren();

  if (heading) {
    const headerRow = createPortfolioText("div", "", "row");
    const headerCol = createPortfolioText("div", "", "col-lg-12");
    headerCol.appendChild(createPortfolioText("h2", heading, "page-header"));
    headerRow.appendChild(headerCol);
    container.appendChild(headerRow);
  }
  if (options.description) {
    const descriptionRow = createPortfolioText("div", "", "row");
    const descriptionCol = createPortfolioText("div", "", "col-lg-12");
    descriptionCol.appendChild(createPortfolioText("p", options.description));
    descriptionRow.appendChild(descriptionCol);
    container.appendChild(descriptionRow);
  }
  if (!items.length) {
    if (options.emptyMessage) {
      const emptyRow = createPortfolioText("div", "", "row");
      const emptyCol = createPortfolioText("div", "", "col-lg-12");
      emptyCol.appendChild(
        createPortfolioText("p", options.emptyMessage, "archive-empty"),
      );
      emptyRow.appendChild(emptyCol);
      container.appendChild(emptyRow);
    }
    return true;
  }
  const row = createPortfolioText("div", "", "row portfolio-grid");
  items.forEach((work) => row.appendChild(renderWorkCard(work, options)));
  container.appendChild(row);
  return true;
}

/** Return published public records matching category and discoverability filters. */
export function selectPublicWorks(manifest, options = {}) {
  const works = Array.isArray(manifest) ? manifest : [];
  const categories = options.categories ? new Set(options.categories) : null;
  return works.filter((work) => {
    if (!work || work.public !== true || work.publicationStatus !== "published")
      return false;
    if (options.category && work.category !== options.category) return false;
    if (categories && !categories.has(work.category)) return false;
    if (options.indexableOnly && work.indexable !== true) return false;
    if (options.directoryOnly && work.showInDirectory !== true) return false;
    if (options.featuredOnly && work.featured !== true) return false;
    if (!work.route) return false;
    if (!work.thumbnail && !work.featuredThumbnail) return false;
    return true;
  });
}
