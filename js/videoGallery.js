import {
  resolvePortfolioContainer,
  createPortfolioText,
} from "./portfolio-core.js";

/**
 * Render grouped embedded-video records using the shared safe DOM helpers.
 * Page-specific section/grid composition is preserved.
 */
export function createVideoGallery(target, sectionsData) {
  const container = resolvePortfolioContainer(target);
  if (!container) return false;

  container.replaceChildren();
  const sections = Array.isArray(sectionsData) ? sectionsData : [];

  sections.forEach(({ label, title, videos } = {}) => {
    const section = createPortfolioText("section", "", "video-section");
    if (label) section.setAttribute("aria-label", String(label));

    const heading = createPortfolioText("h2", title || "", "section-title");
    section.appendChild(heading);

    const grid = createPortfolioText("div", "", "video-grid");
    grid.setAttribute("role", "list");

    const entries = Array.isArray(videos) ? videos : [];
    entries.forEach(({ src, title: videoTitle, description } = {}) => {
      const item = createPortfolioText("div", "", "video-item");
      item.setAttribute("role", "listitem");

      if (src) {
        const wrapper = createPortfolioText("div", "", "video-wrapper");
        const iframe = document.createElement("iframe");
        iframe.src = String(src);
        iframe.title = String(videoTitle || title || "Embedded video");
        iframe.loading = "lazy";
        iframe.allowFullscreen = true;
        wrapper.appendChild(iframe);
        item.appendChild(wrapper);
      }

      if (videoTitle) {
        item.appendChild(createPortfolioText("h3", videoTitle, "video-title"));
      }
      if (description) {
        item.appendChild(
          createPortfolioText("p", description, "video-description"),
        );
      }
      grid.appendChild(item);
    });

    section.appendChild(grid);
    container.appendChild(section);
  });

  return true;
}
