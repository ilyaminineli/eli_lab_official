/**
 * Shared work-card renderer for directory and collection pages.
 *
 * The public manifest owns content data; this module owns the presentation.
 * Legacy callers can continue passing {link, imgSrc, alt} objects.
 */
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

function normalizeWork(work) {
  return {
    title: work.title || work.alt || "Untitled work",
    link: work.route || work.link || "#",
    image: work.featuredThumbnail || work.thumbnail || work.imgSrc || "",
    alt: work.alt || work.imgAlt || work.title || "",
    description: work.description || "",
  };
}

function renderWorkCard(work, options = {}) {
  const item = normalizeWork(work);
  const columnClass = options.columns === 2
    ? "col-md-6 col-sm-6 img-portfolio"
    : "col-md-4 col-sm-6 img-portfolio";
  const column = createElement("div", columnClass);

  const anchor = createElement("a");
  anchor.href = item.link;

  const image = createElement("img", "img-responsive img-portfolio-image img-hover");
  image.src = item.image;
  image.alt = item.alt;
  image.loading = "lazy";
  image.decoding = "async";
  anchor.appendChild(image);
  column.appendChild(anchor);

  if (options.showCaptions !== false && (item.title || item.description)) {
    const caption = createElement("div", "project-caption");
    if (item.title) caption.appendChild(createElement("h3", "", item.title));
    if (item.description) caption.appendChild(createElement("p", "project-description", item.description));
    column.appendChild(caption);
  }

  return column;
}

/**
 * Render a list into a target element or its ID.
 * Options: columns (2 or 3), showCaptions, description, emptyMessage.
 */
export function createPortfolio(projectItems, containerId, heading = "Selected Projects", options = {}) {
  const container = typeof containerId === "string"
    ? document.getElementById(containerId)
    : containerId;
  if (!container) return false;

  const items = Array.isArray(projectItems) ? projectItems : [];
  container.replaceChildren();

  if (heading) {
    const headerRow = createElement("div", "row");
    const headerCol = createElement("div", "col-lg-12");
    headerCol.appendChild(createElement("h2", "page-header", heading));
    headerRow.appendChild(headerCol);
    container.appendChild(headerRow);
  }

  if (options.description) {
    const descriptionRow = createElement("div", "row");
    const descriptionCol = createElement("div", "col-lg-12");
    descriptionCol.appendChild(createElement("p", "", options.description));
    descriptionRow.appendChild(descriptionCol);
    container.appendChild(descriptionRow);
  }

  if (!items.length) {
    if (options.emptyMessage) {
      const emptyRow = createElement("div", "row");
      const emptyCol = createElement("div", "col-lg-12");
      emptyCol.appendChild(createElement("p", "archive-empty", options.emptyMessage));
      emptyRow.appendChild(emptyCol);
      container.appendChild(emptyRow);
    }
    return true;
  }

  // A single row is the Bootstrap grid owner; columns flow into subsequent rows.
  const row = createElement("div", "row portfolio-grid");
  items.forEach((work) => row.appendChild(renderWorkCard(work, options)));
  container.appendChild(row);
  return true;
}

/** Return published public records matching category and discoverability filters. */
export function selectPublicWorks(manifest, options = {}) {
  const works = Array.isArray(manifest) ? manifest : [];
  const categories = options.categories
    ? new Set(options.categories)
    : null;

  return works.filter((work) => {
    if (!work || work.public !== true || work.publicationStatus !== "published") return false;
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
