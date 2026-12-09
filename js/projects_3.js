/**
 * Shared work-card renderer.
 *
 * The data manifest owns project information; this module owns card markup.
 * Legacy pages may still pass local project arrays while being migrated.
 */
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

function normalizeWork(work, basePath) {
  return {
    id: work.id || "",
    title: work.title || work.alt || "Untitled work",
    link: work.route || work.link || "#",
    image: work.featuredThumbnail || work.thumbnail || work.imgSrc || "",
    alt: work.alt || work.imgAlt || work.title || "",
    description: work.description || "",
    year: work.year || "",
    basePath,
  };
}

function renderWorkCard(work, basePath) {
  const item = normalizeWork(work, basePath);
  const column = createElement("div", "col-md-4 col-sm-6 img-portfolio");
  const link = createElement("a");
  link.href = item.link;

  const image = createElement("img", "img-responsive img-hover");
  image.src = item.image;
  image.alt = item.alt;
  image.loading = "lazy";
  image.decoding = "async";
  link.appendChild(image);
  column.appendChild(link);

  if (item.title || item.description) {
    const caption = createElement("div", "project-caption");
    if (item.title) caption.appendChild(createElement("h3", "", item.title));
    if (item.description) caption.appendChild(createElement("p", "", item.description));
    column.appendChild(caption);
  }

  return column;
}

/**
 * Render a list into an existing container.
 * Options: heading, description, columns (default 3), showCaptions.
 */
export function createPortfolio(projectItems, containerId, heading = "Selected Projects", options = {}) {
  const container = typeof containerId === "string"
    ? document.getElementById(containerId)
    : containerId;
  if (!container) return false;

  const items = Array.isArray(projectItems) ? projectItems : [];
  container.replaceChildren();

  if (heading) {
    const headingRow = createElement("div", "row");
    const headingColumn = createElement("div", "col-lg-12");
    headingColumn.appendChild(createElement("h2", "page-header", heading));
    headingRow.appendChild(headingColumn);
    container.appendChild(headingRow);
  }

  if (options.description) {
    const descriptionRow = createElement("div", "row");
    const descriptionColumn = createElement("div", "col-lg-12");
    descriptionColumn.appendChild(createElement("p", "", options.description));
    descriptionRow.appendChild(descriptionColumn);
    container.appendChild(descriptionRow);
  }

  if (!items.length) {
    if (options.emptyMessage) {
      const emptyRow = createElement("div", "row");
      emptyRow.appendChild(createElement("div", "col-lg-12", options.emptyMessage));
      container.appendChild(emptyRow);
    }
    return true;
  }

  const row = createElement("div", "row");
  items.forEach((work) => {
    const card = renderWorkCard(work);
    if (options.showCaptions === false) {
      card.querySelector(".project-caption")?.remove();
    }
    row.appendChild(card);
  });
  container.appendChild(row);
  return true;
}

/** Return manifest works by category with publication filters applied. */
export function selectPublicWorks(manifest, options = {}) {
  const works = Array.isArray(manifest) ? manifest : [];
  return works.filter((work) => {
    if (options.category && work.category !== options.category) return false;
    if (options.categories && !options.categories.includes(work.category)) return false;
    if (options.indexableOnly && work.indexable !== true) return false;
    if (options.directoryOnly && work.showInDirectory !== true) return false;
    if (options.featuredOnly && work.featured !== true) return false;
    if (work.public === false || work.publicationStatus !== "published") return false;
    if (work.route && !work.thumbnail && !work.featuredThumbnail) return false;
    return Boolean(work.route);
  });
}
