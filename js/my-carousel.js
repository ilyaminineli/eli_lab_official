function createCarousel(images, containerId, imageAlts = []) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const pageTitle =
    document.querySelector("main h1, h1.page-header")?.textContent?.trim() ||
    document.title ||
    "Project";
  const safeId = String(containerId).replace(/[^a-zA-Z0-9_-]/g, "-");
  const carouselId = `carousel-${safeId}`;

  const carousel = document.createElement("div");
  carousel.id = carouselId;
  carousel.classList.add("carousel", "slide");
  carousel.setAttribute("role", "region");
  carousel.setAttribute("aria-roledescription", "carousel");
  carousel.setAttribute("aria-label", `${pageTitle} image gallery`);

  const inner = document.createElement("div");
  inner.classList.add("carousel-inner");
  inner.setAttribute("aria-live", "polite");

  images.forEach((src, idx) => {
    const item = document.createElement("div");
    item.classList.add("item");
    if (idx === 0) item.classList.add("active");
    item.setAttribute("role", "group");
    item.setAttribute("aria-roledescription", "slide");
    item.setAttribute("aria-label", `${idx + 1} of ${images.length}`);
    item.setAttribute("aria-hidden", idx === 0 ? "false" : "true");

    const img = document.createElement("img");
    img.classList.add("img-responsive");
    img.src = src;
    img.alt = imageAlts[idx] || `${pageTitle} image ${idx + 1}`;
    img.dataset.hoverTitleEn = pageTitle;

    const main = document.querySelector("main");
    if (main?.dataset?.workId) img.dataset.hoverId = main.dataset.workId;
    if (main?.dataset?.workTitleJa)
      img.dataset.hoverTitleJa = main.dataset.workTitleJa;

    item.appendChild(img);
    inner.appendChild(item);
  });

  carousel.appendChild(inner);

  const controlPrev = document.createElement("a");
  controlPrev.classList.add("left", "carousel-control");
  controlPrev.href = `#${carouselId}`;
  controlPrev.setAttribute("data-slide", "prev");
  controlPrev.setAttribute("aria-label", "Previous image");
  controlPrev.setAttribute("aria-controls", carouselId);
  const previousIcon = document.createElement("span");
  previousIcon.classList.add("glyphicon", "glyphicon-chevron-left");
  previousIcon.setAttribute("aria-hidden", "true");
  controlPrev.appendChild(previousIcon);

  const controlNext = document.createElement("a");
  controlNext.classList.add("right", "carousel-control");
  controlNext.href = `#${carouselId}`;
  controlNext.setAttribute("data-slide", "next");
  controlNext.setAttribute("aria-label", "Next image");
  controlNext.setAttribute("aria-controls", carouselId);
  const nextIcon = document.createElement("span");
  nextIcon.classList.add("glyphicon", "glyphicon-chevron-right");
  nextIcon.setAttribute("aria-hidden", "true");
  controlNext.appendChild(nextIcon);

  carousel.appendChild(controlPrev);
  carousel.appendChild(controlNext);
  container.appendChild(carousel);

  // Manual navigation only: avoid unexpected auto-advancing artwork.
  if (window.jQuery && window.jQuery.fn.carousel) {
    window.jQuery(carousel).carousel({
      interval: false,
      keyboard: true,
      pause: true,
      wrap: true,
    });
    window.jQuery(carousel).on("slid.bs.carousel", () => {
      const items = [...inner.querySelectorAll(".item")];
      items.forEach((item) => {
        item.setAttribute(
          "aria-hidden",
          item.classList.contains("active") ? "false" : "true",
        );
      });
    });
  }
}
