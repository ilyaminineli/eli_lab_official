import {
  createPortfolioImageLink,
  normalizePortfolioItem,
  resolvePortfolioContainer,
} from "./portfolio-core.js";

function element(tag, className = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function appendText(parent, tag, value, className = "") {
  if (value == null || value === "") return null;
  const node = element(tag, className);
  node.textContent = String(value);
  parent.appendChild(node);
  return node;
}

function appendDate(parent, value) {
  if (!value) return;
  const date = element("p");
  const icon = element("i", "fa fa-clock-o");
  icon.setAttribute("aria-hidden", "true");
  date.appendChild(icon);
  date.appendChild(document.createTextNode(" " + String(value)));
  parent.appendChild(date);
}

function appendImage(parent, record, item) {
  if (!item.image) return;
  const link = createPortfolioImageLink(item, {
    imageClass: "img-responsive img-hover",
  });
  link.href = record.url || record.eventUrl || item.link;
  parent.appendChild(link);
}

function createArchiveRecord(record, kind) {
  const item = normalizePortfolioItem(
    {
      ...record,
      link: record.url || record.eventUrl || record.link,
      image: record.imgSrc || record.image || record.thumbnail,
      alt: record.imgAlt || record.alt || record.title,
    },
    { fallbackTitle: "Untitled event" },
  );
  const row = element("div", "row eli-event-record eli-event-record-" + kind);
  const column = element("div", "col-md-8");
  appendText(column, "h2", item.title, "display-1");
  appendDate(column, record.date);
  appendImage(column, record, item);
  appendText(column, "p", record.description);
  row.appendChild(column);
  return row;
}

function createListingRecord(record) {
  const item = normalizePortfolioItem(
    {
      ...record,
      link: record.eventUrl || record.url || record.link,
      image: record.imgSrc || record.image || record.thumbnail,
      alt: record.imgAlt || record.alt || record.title,
    },
    { fallbackTitle: "Untitled event" },
  );
  const row = element("div", "row eli-event-record eli-event-record-live");
  const dateColumn = element("div", "col-md-1 text-center");
  appendText(dateColumn, "p", record.date);
  const imageColumn = element("div", "col-md-5");
  appendImage(imageColumn, record, item);
  const infoColumn = element("div", "col-md-6");

  const heading = element("h3");
  const titleLink = element("a");
  titleLink.href = item.link;
  titleLink.textContent = item.title;
  heading.appendChild(titleLink);
  infoColumn.appendChild(heading);

  if (record.authorName) {
    const author = element("p");
    if (record.authorUrl) {
      const link = element("a");
      link.href = record.authorUrl;
      link.textContent = record.authorName;
      author.appendChild(link);
    } else {
      author.textContent = record.authorName;
    }
    infoColumn.appendChild(author);
  }
  appendText(infoColumn, "p", record.description);

  row.appendChild(dateColumn);
  row.appendChild(imageColumn);
  row.appendChild(infoColumn);
  return row;
}

/**
 * Shared event-record renderer.
 * layout="archive" preserves the historic exhibition/event record layout.
 * layout="listing" preserves the historic date/image/description directory row.
 */
export function createEventRecords(records, target, options = {}) {
  const container = resolvePortfolioContainer(target);
  if (!container) {
    console.error("Event-record container not found:", target);
    return false;
  }

  const layout = options.layout === "listing" ? "listing" : "archive";
  const kind = options.kind || "event";
  container.replaceChildren();

  const entries = Array.isArray(records) ? records : [];
  entries.forEach((record, index) => {
    const row =
      layout === "listing"
        ? createListingRecord(record || {})
        : createArchiveRecord(record || {}, kind);
    container.appendChild(row);
    if (layout === "listing" && index < entries.length - 1) {
      container.appendChild(element("hr"));
    }
    if (layout === "archive" && index < entries.length - 1) {
      container.appendChild(element("hr"));
    }
  });

  return true;
}
