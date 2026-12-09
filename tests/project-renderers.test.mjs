import assert from "node:assert/strict";
import test from "node:test";
import { createPortfolio } from "../js/projects_3.js";
import { createPortfolio as createFourColumnPortfolio } from "../js/projects_4.js";
import { createPortfolioText } from "../js/projects_text.js";

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.className = "";
    this.textContent = "";
    this.dataset = {};
  }

  appendChild(child) {
    if (!child) throw new TypeError("Cannot append an empty child");
    this.children.push(child);
    return child;
  }

  append(...children) {
    children.forEach((child) => this.children.push(child));
  }

  replaceChildren(...children) {
    this.children = [];
    children.forEach((child) => this.appendChild(child));
  }
}

async function withFakeDocument(run) {
  const previous = globalThis.document;
  const targets = new Map();
  globalThis.document = {
    getElementById(id) {
      return targets.get(id) || null;
    },
    createElement(tagName) {
      return new FakeElement(tagName);
    },
  };

  const createTarget = (id) => {
    const target = new FakeElement("div");
    targets.set(id, target);
    return target;
  };

  try {
    await run(createTarget);
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
}

test("project grid renders safe record text and preserves Bootstrap columns", async () => {
  await withFakeDocument((createTarget) => {
    const target = createTarget("projects");
    const ok = createPortfolio(
      [
        {
          title: "<script>not markup</script>",
          route: "/works/example.html",
          thumbnail: "/images/example.png",
          alt: "A documented example",
          description: "<em>literal description</em>",
        },
      ],
      "projects",
      "Selected Works",
      { columns: 3 },
    );

    assert.equal(ok, true);
    assert.equal(target.children.length, 2);
    assert.equal(
      target.children[0].children[0].children[0].textContent,
      "Selected Works",
    );

    const grid = target.children[1];
    assert.equal(grid.className, "row portfolio-grid");
    assert.equal(grid.children.length, 1);

    const card = grid.children[0];
    assert.equal(card.className, "col-md-4 col-sm-6 img-portfolio");
    assert.equal(card.children[0].tagName, "A");
    assert.equal(card.children[0].href, "/works/example.html");
    assert.equal(card.children[0].children[0].src, "/images/example.png");
    assert.equal(card.children[0].children[0].alt, "A documented example");
    assert.equal(card.children[0].children[0].loading, "lazy");
    assert.equal(card.children[0].children[0].decoding, "async");
    assert.equal(
      card.children[0].children[0].dataset.eliImageReplacement,
      "true",
    );
    assert.equal(
      card.children[0].children[0].dataset.eliPreviewSize,
      "750x500",
    );

    const caption = card.children[1];
    assert.equal(
      caption.children.length,
      1,
      "preview title is rendered inside the image replacement",
    );
    assert.equal(caption.children[0].tagName, "P");
    assert.equal(
      caption.children[0].textContent,
      "<em>literal description</em>",
    );
  });
});

test("incomplete project records do not create empty or dead image links", async () => {
  await withFakeDocument((createTarget) => {
    const target = createTarget("projects");
    const ok = createPortfolio(
      [{ title: "Archive record without a verified preview" }],
      "projects",
      "",
      { columns: 2 },
    );

    assert.equal(ok, true);
    const grid = target.children[0];
    assert.equal(grid.className, "row portfolio-grid");
    assert.equal(grid.children[0].className, "col-md-6 col-sm-6 img-portfolio");
    assert.equal(grid.children[0].children.length, 1);
    assert.equal(grid.children[0].children[0].className, "project-caption");
    assert.equal(
      grid.children[0].children[0].children[0].textContent,
      "Archive record without a verified preview",
    );
    assert.equal(
      grid.children[0].children.some((node) => node.tagName === "A"),
      false,
    );
  });
});

test("legacy four-column and text adapters delegate to the shared grid renderer", async () => {
  await withFakeDocument((createTarget) => {
    const fourColumnTarget = createTarget("four-column");
    assert.equal(
      createFourColumnPortfolio(
        [{ title: "Four-column record", thumbnail: "/images/four.png" }],
        "four-column",
      ),
      true,
    );
    const fourColumnGrid = fourColumnTarget.children[0];
    assert.equal(fourColumnGrid.className, "row portfolio-grid");
    assert.equal(
      fourColumnGrid.children[0].className,
      "col-md-3 col-sm-6 img-portfolio",
    );
    assert.equal(fourColumnGrid.children[0].children[0].tagName, "IMG");
    assert.equal(
      fourColumnGrid.children[0].children[0].dataset.eliImageReplacement,
      "true",
    );
    assert.equal(
      fourColumnGrid.children[0].children[0].dataset.eliPreviewSize,
      "750x500",
    );

    const textTarget = createTarget("text-list");
    assert.equal(
      createPortfolioText(
        [{ title: "Text record", route: "/works/text.html" }],
        "text-list",
        "Browse the archive",
      ),
      true,
    );
    const textGrid = textTarget.children[1];
    assert.equal(textGrid.className, "row portfolio-grid");
    assert.equal(
      textGrid.children[0].className,
      "col-md-6 col-sm-6 img-portfolio",
    );
    assert.equal(textGrid.children[0].children[0].className, "project-caption");
    assert.equal(
      textGrid.children[0].children[0].children[0].textContent,
      "Text record",
    );
  });
});

test("project grid reports missing targets and renders an explicit empty state", async () => {
  await withFakeDocument((createTarget) => {
    assert.equal(createPortfolio([], "missing"), false);

    const target = createTarget("projects");
    assert.equal(
      createPortfolio([], "projects", "", {
        emptyMessage: "No public works yet.",
      }),
      true,
    );
    assert.equal(target.children.length, 1);
    assert.equal(target.children[0].className, "row");
    assert.equal(
      target.children[0].children[0].children[0].textContent,
      "No public works yet.",
    );
  });
});
