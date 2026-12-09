import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.className = "";
    this.classList = {
      add: (...names) => {
        const current = new Set(this.className.split(/\s+/).filter(Boolean));
        names.forEach((name) => current.add(name));
        this.className = [...current].join(" ");
      },
    };
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
}

async function loadCarousel() {
  const source = await readFile(
    new URL("../js/my-carousel.js", import.meta.url),
    "utf8",
  );
  const target = new FakeElement("div");
  const document = {
    title: "Document title",
    querySelector() {
      return { textContent: "Example project" };
    },
    getElementById(id) {
      return id === "gallery-target" ? target : null;
    },
    createElement(tagName) {
      return new FakeElement(tagName);
    },
  };
  const context = { document, window: {} };
  vm.runInNewContext(
    source + "\nglobalThis.__createCarousel = createCarousel;",
    context,
    { filename: "my-carousel.js" },
  );
  return { createCarousel: context.__createCarousel, target, source };
}

test("legacy image carousel builds accessible slides and controls with safe DOM nodes", async () => {
  const { createCarousel, target, source } = await loadCarousel();
  createCarousel(["/images/one.jpg", "/images/two.jpg"], "gallery-target", [
    "A performer in a rehearsal room.",
  ]);

  const carousel = target.children[0];
  assert.equal(carousel.id, "carousel-gallery-target");
  assert.equal(carousel.className, "carousel slide");
  assert.equal(carousel.attributes.role, "region");
  assert.equal(carousel.attributes["aria-roledescription"], "carousel");
  assert.equal(
    carousel.attributes["aria-label"],
    "Example project image gallery",
  );

  const inner = carousel.children[0];
  assert.equal(inner.className, "carousel-inner");
  assert.equal(inner.attributes["aria-live"], "polite");
  assert.equal(inner.children.length, 2);

  const firstSlide = inner.children[0];
  const secondSlide = inner.children[1];
  assert.equal(firstSlide.className, "item active");
  assert.equal(firstSlide.attributes["aria-label"], "1 of 2");
  assert.equal(firstSlide.attributes["aria-hidden"], "false");
  assert.equal(firstSlide.children[0].src, "/images/one.jpg");
  assert.equal(firstSlide.children[0].alt, "A performer in a rehearsal room.");
  assert.equal(firstSlide.children[0].dataset.hoverTitleEn, "Example project");

  assert.equal(secondSlide.className, "item");
  assert.equal(secondSlide.attributes["aria-label"], "2 of 2");
  assert.equal(secondSlide.attributes["aria-hidden"], "true");
  assert.equal(secondSlide.children[0].src, "/images/two.jpg");
  assert.equal(secondSlide.children[0].alt, "Example project image 2");
  assert.equal(secondSlide.children[0].dataset.hoverTitleEn, "Example project");

  const previous = carousel.children[1];
  const next = carousel.children[2];
  assert.equal(previous.attributes["aria-label"], "Previous image");
  assert.equal(previous.attributes["aria-controls"], carousel.id);
  assert.equal(
    previous.children[0].className,
    "glyphicon glyphicon-chevron-left",
  );
  assert.equal(previous.children[0].attributes["aria-hidden"], "true");
  assert.equal(next.attributes["aria-label"], "Next image");
  assert.equal(next.attributes["aria-controls"], carousel.id);
  assert.equal(next.children[0].className, "glyphicon glyphicon-chevron-right");
  assert.equal(next.children[0].attributes["aria-hidden"], "true");
  assert.doesNotMatch(source, /\.innerHTML\s*=/);
});

test("legacy image carousel exits cleanly when the target container is absent", async () => {
  const { createCarousel } = await loadCarousel();
  assert.doesNotThrow(() =>
    createCarousel(["/images/one.jpg"], "missing-target"),
  );
});
