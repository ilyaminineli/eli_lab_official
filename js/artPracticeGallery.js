/**
 * Art-practice renderer. Uses the same data contract as the project renderer
 * while preserving the established horizontal image/title row layout.
 */
export function renderArtPracticeSection(containerId, items) {
  const container = typeof containerId === "string"
    ? document.getElementById(containerId)
    : containerId;
  if (!container) return false;

  const entries = Array.isArray(items) ? items : [];
  container.replaceChildren();

  entries.forEach((item) => {
    const row = document.createElement("div");
    row.className = "row align-items-center art-practice-item";

    const imageCol = document.createElement("div");
    imageCol.className = "col-md-5";
    const link = document.createElement("a");
    link.href = item.route || item.link || "#";

    const image = document.createElement("img");
    image.className = "img-responsive img-hover";
    image.src = item.thumbnail || item.imgSrc || "";
    image.alt = item.alt || item.imgAlt || item.title || "";
    image.loading = "lazy";
    image.decoding = "async";
    link.appendChild(image);
    imageCol.appendChild(link);

    const titleCol = document.createElement("div");
    titleCol.className = "col-md-7";
    const heading = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.href = item.route || item.link || "#";
    titleLink.textContent = item.title || "Untitled work";
    heading.appendChild(titleLink);
    titleCol.appendChild(heading);

    if (item.description) {
      const description = document.createElement("p");
      description.textContent = item.description;
      titleCol.appendChild(description);
    }

    row.append(imageCol, titleCol);
    container.appendChild(row);
    container.appendChild(document.createElement("hr"));
  });

  return true;
}
