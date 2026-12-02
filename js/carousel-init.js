// Initialise page carousels without automatic movement.
// Visitors control the sequence with the labelled previous / next controls.
(function ($) {
  if (!$) return;
  $(function () {
    $(".carousel").each(function () {
      const carousel = $(this);
      const slides = carousel.find(".item");
      const title =
        document
          .querySelector("main h1, h1.page-header")
          ?.textContent?.trim() ||
        document.title ||
        "Featured work";

      if (!carousel.attr("role")) carousel.attr("role", "region");
      if (!carousel.attr("aria-roledescription"))
        carousel.attr("aria-roledescription", "carousel");
      if (!carousel.attr("aria-label"))
        carousel.attr("aria-label", `${title} carousel`);

      slides.each(function (index) {
        const slide = $(this);
        slide.attr("role", "group");
        slide.attr("aria-roledescription", "slide");
        slide.attr("aria-label", `${index + 1} of ${slides.length}`);
        slide.attr("aria-hidden", slide.hasClass("active") ? "false" : "true");
      });

      carousel.find(".carousel-control").each(function () {
        const control = $(this);
        const isPrevious = control.hasClass("left");
        control.attr(
          "aria-label",
          isPrevious ? "Previous slide" : "Next slide",
        );
        control.attr("aria-controls", carousel.attr("id") || "");
        control.find("span").attr("aria-hidden", "true");
      });

      carousel.carousel({
        interval: false,
        keyboard: true,
        pause: true,
        wrap: true,
      });
      carousel.on("slid.bs.carousel", function () {
        slides.each(function () {
          $(this).attr(
            "aria-hidden",
            $(this).hasClass("active") ? "false" : "true",
          );
        });
      });
    });
  });
})(window.jQuery);
