/**
 * Legacy-compatible wide-row renderer for the animation and video-art index.
 * Uses the same manifest record shape as the shared portfolio renderer.
 */
export function createArtContent(artworks, containerId) {
  const container = typeof containerId === "string"
    ? document.getElementById(containerId)
    : containerId;
  if (!container) return false;

  const items = Array.isArray(artworks) ? artworks : [];
  container.replaceChildren();

  items.forEach((artwork, index) => {
    const row = document.createElement("section");
    row.className = "row animation-work-row";

    const imageCol = document.createElement("div");
    imageCol.className = "col-md-7";
    const link = document.createElement("a");
    link.href = artwork.route || artwork.url || artwork.link || "#";

    const image = document.createElement("img");
    image.className = "img-responsive img-hover";
    image.src = artwork.thumbnail || artwork.imgSrc || "";
    image.alt = artwork.alt || artwork.imgAlt || artwork.title || "Animation preview";
    image.loading = "lazy";
    image.decoding = "async";
    link.appendChild(image);
    imageCol.appendChild(link);

    const textCol = document.createElement("div");
    textCol.className = "col-md-5";
    const heading = document.createElement("h3");
    heading.textContent = artwork.title || "Untitled work";
    textCol.appendChild(heading);

    if (artwork.description) {
      const description = document.createElement("p");
      description.textContent = artwork.description;
      textCol.appendChild(description);
    }

    row.append(imageCol, textCol);
    container.appendChild(row);
    if (index < items.length - 1) container.appendChild(document.createElement("hr"));
  });

  return true;
}
