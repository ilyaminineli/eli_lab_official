import assert from "node:assert/strict";
import test from "node:test";
import { createArtContent } from "../js/animaContent.js";

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.className = "";
    this.textContent = "";
    this.attributes = {};
  }
  appendChild(child) {
    if (!child) throw new TypeError("Cannot append an empty child");
    this.children.push(child);
    return child;
  }
  append(...children) {
    children.forEach((child) => this.appendChild(child));
  }
  replaceChildren(...children) {
    this.children = [];
    children.forEach((child) => this.appendChild(child));
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
}

test("animation renderer tolerates incomplete media and keeps legacy row geometry", async () => {
  const previous = globalThis.document;
  const target = new FakeElement("div");
  globalThis.document = {
    getElementById(id) {
      return id === "animation" ? target : null;
    },
    createElement(tag) {
      return new FakeElement(tag);
    },
  };

  try {
    const rendered = createArtContent(
      [
        {
          title: "Unlinked archive record",
          description: "Text-only placeholder",
        },
        {
          title: "Image record",
          src: "/images/preview.png",
          description: "Verified preview",
        },
        {
          title: "Linked record",
          image: "/images/linked.png",
          route: "/work.html",
        },
      ],
      "animation",
    );

    assert.equal(rendered, true);
    assert.equal(target.children.length, 5, "three rows and two separators");
    const first = target.children[0];
    assert.equal(first.className, "row animation-work-row");
    assert.equal(first.children[0].className, "col-md-7");
    assert.equal(first.children[0].children.length, 0);
    assert.equal(first.children[1].className, "col-md-5");
    assert.equal(
      first.children[1].children[0].textContent,
      "Unlinked archive record",
    );

    const second = target.children[2];
    assert.equal(
      second.className,
      "row animation-work-row eli-image-preview-group",
    );
    assert.equal(
      second.children[0].children[0].tagName,
      "IMG",
      "unlinked preview remains a direct image",
    );
    assert.equal(
      second.children[1].children.length,
      1,
      "preview title is supplied by the image replacement",
    );
    assert.equal(second.children[0].children[0].src, "/images/preview.png");

    const third = target.children[4];
    assert.equal(
      third.className,
      "row animation-work-row eli-image-preview-group",
    );
    assert.equal(
      third.children[1].children.length,
      0,
      "no duplicate H3 beside a preview image",
    );
    assert.equal(third.children[0].children[0].tagName, "A");
    assert.equal(third.children[0].children[0].href, "/work.html");
    assert.equal(third.children[0].children[0].children[0].tagName, "IMG");
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
