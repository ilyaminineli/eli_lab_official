import assert from "node:assert/strict";
import test from "node:test";
import { createVideoGallery } from "../js/videoGallery.js";

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.className = "";
    this.textContent = "";
  }
  appendChild(child) {
    if (!child) throw new TypeError("Cannot append an empty child");
    this.children.push(child);
    return child;
  }
  replaceChildren(...children) {
    this.children = [];
    children.forEach((child) => this.appendChild(child));
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
}

test("video gallery preserves grouped Bootstrap-era structure and safe record text", () => {
  const previous = globalThis.document;
  const target = new FakeElement("div");
  globalThis.document = {
    createElement(tag) {
      return new FakeElement(tag);
    },
  };

  try {
    const ok = createVideoGallery(target, [
      {
        label: "Video art archive",
        title: "Video works",
        videos: [
          {
            src: "https://www.youtube.com/embed/example",
            title: "<script>not markup</script>",
            description: "Description stays plain text.",
          },
          {
            title: "Archive record without an embed",
            description: "Do not create an empty iframe.",
          },
        ],
      },
    ]);

    assert.equal(ok, true);
    assert.equal(target.children.length, 1);
    const section = target.children[0];
    assert.equal(section.tagName, "SECTION");
    assert.equal(section.className, "video-section");
    assert.equal(section.attributes["aria-label"], "Video art archive");
    assert.equal(section.children[0].tagName, "H2");
    assert.equal(section.children[0].textContent, "Video works");

    const grid = section.children[1];
    assert.equal(grid.className, "video-grid");
    assert.equal(grid.attributes.role, "list");
    assert.equal(grid.children.length, 2);

    const first = grid.children[0];
    assert.equal(first.className, "video-item");
    assert.equal(first.attributes.role, "listitem");
    assert.equal(first.children[0].children[0].tagName, "IFRAME");
    assert.equal(
      first.children[0].children[0].src,
      "https://www.youtube.com/embed/example",
    );
    assert.equal(
      first.children[0].children[0].title,
      "<script>not markup</script>",
    );
    assert.equal(first.children[0].children[0].loading, "lazy");
    assert.equal(first.children[0].children[0].allowFullscreen, true);
    assert.equal(first.children[1].textContent, "<script>not markup</script>");
    assert.equal(
      first.children[2].textContent,
      "Description stays plain text.",
    );

    const second = grid.children[1];
    assert.equal(second.children.length, 2);
    assert.equal(second.children[0].tagName, "H3");
    assert.equal(
      second.children[0].textContent,
      "Archive record without an embed",
    );
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});

test("video gallery handles missing targets and malformed section collections", () => {
  const previous = globalThis.document;
  const target = new FakeElement("div");
  globalThis.document = {
    getElementById(id) {
      return id === "gallery" ? target : null;
    },
    createElement(tag) {
      return new FakeElement(tag);
    },
  };
  try {
    assert.equal(createVideoGallery("missing", []), false);
    assert.equal(createVideoGallery("gallery", null), true);
    assert.equal(target.children.length, 0);
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
