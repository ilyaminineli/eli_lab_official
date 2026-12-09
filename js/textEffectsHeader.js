// Shared text-effects carousel header. Keep the exact same slide structure
// on every slide: .fill is the background layer and .carousel-caption is its
// sibling. This keeps .ntitle positioning predictable in the original CSS.
export function injectTextEffectsHeader(
  targetSelector = "#text-effects-header",
) {
  const container = document.querySelector(targetSelector);
  if (!container) return false;

  const slides = [
    [
      "The",
      "extent",
      "of",
      "distress",
      "and",
      "absence",
      "of",
      "peace",
      "and",
      "of",
      "regard",
      "for",
      "others",
      "is",
      "shocking",
      "to",
      "witness",
    ],
    ["From", "Chaos", "to", "Pieces", "of", "the", "Whole"],
    ["Freundschaft", "und", "Zusammenarbeit"],
  ];

  const carousel = document.createElement("header");
  carousel.id = "myCarousel";
  carousel.className = "carousel slide";
  carousel.setAttribute("role", "region");
  carousel.setAttribute("aria-label", "Text effects");
  carousel.setAttribute("aria-roledescription", "carousel");

  const inner = document.createElement("div");
  inner.className = "carousel-inner";

  slides.forEach((words, slideIndex) => {
    const slide = document.createElement("div");
    slide.className = slideIndex === 0 ? "item active" : "item";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${slideIndex + 1} of ${slides.length}`);
    slide.setAttribute("aria-hidden", slideIndex === 0 ? "false" : "true");

    const fill = document.createElement("div");
    fill.className = "fill";
    fill.style.backgroundColor = "#010203";

    const caption = document.createElement("div");
    caption.className = "carousel-caption";
    const titleContainer = document.createElement("div");
    titleContainer.className = "ncontainer";
    const title = document.createElement("h2");
    title.className = "ntitle";

    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = `title-nword title-nword-${(index % 7) + 1}`;
      span.textContent = word;
      title.appendChild(span);
      if (index < words.length - 1)
        title.appendChild(document.createTextNode(" "));
    });

    titleContainer.appendChild(title);
    caption.appendChild(titleContainer);
    slide.append(fill, caption);
    inner.appendChild(slide);
  });

  carousel.appendChild(inner);
  carousel.insertAdjacentHTML(
    "beforeend",
    `
    <a class="left carousel-control" href="#myCarousel" data-slide="prev" aria-label="Previous slide"><span class="icon-prev" aria-hidden="true"></span></a>
    <a class="right carousel-control" href="#myCarousel" data-slide="next" aria-label="Next slide"><span class="icon-next" aria-hidden="true"></span></a>
  `,
  );
  container.replaceChildren(carousel);
  return true;
}
