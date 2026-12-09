import {
  createPortfolioImageLink,
  normalizePortfolioItem,
  resolvePortfolioContainer,
  createPortfolioText,
} from "./portfolio-core.js";

function element(tag, className = "") {
  return createPortfolioText(tag, "", className);
}

function appendText(parent, tag, value, className = "") {
  if (value == null || value === "") return null;
  const node = createPortfolioText(tag, value, className);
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
  const media = createPortfolioImageLink(item, {
    imageClass: "img-responsive img-hover",
  });
  if (!media) return;
  if (record.url || record.eventUrl) media.href = record.url || record.eventUrl;
  parent.appendChild(media);
}

function createArchiveRecord(record, kind, previewGroup) {
  const item = normalizePortfolioItem(
    {
      ...record,
      link: record.url || record.eventUrl || record.link,
      image: record.imgSrc || record.image || record.thumbnail,
      alt: record.imgAlt || record.alt || record.title,
    },
    { fallbackTitle: "Untitled event" },
  );
  const row = element(
    "div",
    "row eli-event-record eli-event-record-" +
      kind +
      (previewGroup ? " eli-image-preview-group" : ""),
  );
  const column = element("div", "col-md-8");
  if (!previewGroup || !item.image)
    appendText(column, "h2", item.title, "display-1");
  appendDate(column, record.date);
  appendImage(column, record, item);
  appendText(column, "p", record.description);
  row.appendChild(column);
  return row;
}

function createListingRecord(record, previewGroup) {
  const item = normalizePortfolioItem(
    {
      ...record,
      link: record.eventUrl || record.url || record.link,
      image: record.imgSrc || record.image || record.thumbnail,
      alt: record.imgAlt || record.alt || record.title,
    },
    { fallbackTitle: "Untitled event" },
  );
  const row = element(
    "div",
    "row eli-event-record eli-event-record-live" +
      (previewGroup ? " eli-image-preview-group" : ""),
  );
  const dateColumn = element("div", "col-md-1 text-center");
  appendText(dateColumn, "p", record.date);
  const imageColumn = element("div", "col-md-5");
  appendImage(imageColumn, record, item);
  const infoColumn = element("div", "col-md-6");

  if (!previewGroup || !item.image) {
    const heading = element("h3");
    if (item.link) {
      const titleLink = createPortfolioText("a", item.title);
      titleLink.href = item.link;
      heading.appendChild(titleLink);
    } else {
      heading.textContent = item.title;
    }
    infoColumn.appendChild(heading);
  }

  if (record.authorName) {
    const author = element("p");
    if (record.authorUrl) {
      const link = createPortfolioText("a", record.authorName);
      link.href = record.authorUrl;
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
  const previewGroup =
    entries.filter((record) =>
      Boolean(record && (record.imgSrc || record.image || record.thumbnail)),
    ).length > 1;
  entries.forEach((record, index) => {
    const row =
      layout === "listing"
        ? createListingRecord(record || {}, previewGroup)
        : createArchiveRecord(record || {}, kind, previewGroup);
    container.appendChild(row);
    if (index < entries.length - 1) container.appendChild(element("hr"));
  });
  return true;
}
