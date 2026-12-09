import assert from "node:assert/strict";
import test from "node:test";
import { createExhibitions } from "../js/exhibitions.js";
import { createLiveEvents } from "../js/liveEvents.js";

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.className = "";
    this.textContent = "";
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  replaceChildren(...children) {
    this.children = [];
    for (const child of children) this.appendChild(child);
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
}

function withFakeDocument(run) {
  const previous = globalThis.document;
  const elements = new Map();
  globalThis.document = {
    getElementById(id) {
      return elements.get(id) || null;
    },
    createElement(tagName) {
      return new FakeElement(tagName);
    },
    createTextNode(value) {
      return { nodeType: 3, textContent: String(value) };
    },
  };
  return Promise.resolve()
    .then(() =>
      run((id) => {
        const element = new FakeElement("div");
        elements.set(id, element);
        return element;
      }),
    )
    .finally(() => {
      if (previous === undefined) delete globalThis.document;
      else globalThis.document = previous;
    });
}

test("exhibition adapter preserves the archive layout with semantic headings and safe text", async () => {
  await withFakeDocument((createTarget) => {
    const target = createTarget("exhibitions");
    const ok = createExhibitions(
      [
        {
          title: "Exhibition record",
          date: "2022",
          url: "/exhibition.html",
          imgSrc: "/exhibition.jpg",
          description: "<not markup>",
        },
      ],
      "exhibitions",
    );

    assert.equal(ok, true);
    const row = target.children[0];
    assert.equal(
      row.className,
      "row eli-event-record eli-event-record-exhibition",
    );
    const column = row.children[0];
    assert.equal(column.className, "col-md-8");
    assert.equal(column.children[0].tagName, "H2");
    assert.equal(column.children[0].textContent, "Exhibition record");

    const imageLink = column.children.find((node) => node.tagName === "A");
    const image = imageLink.children[0];
    assert.equal(image.alt, "Exhibition record");
    assert.equal(image.loading, "lazy");
    assert.equal(image.decoding, "async");

    const description = column.children.at(-1);
    assert.equal(description.tagName, "P");
    assert.equal(description.textContent, "<not markup>");
  });
});

test("live event adapter preserves the date/image/info row pattern", async () => {
  await withFakeDocument((createTarget) => {
    const target = createTarget("live");
    const ok = createLiveEvents(
      [
        {
          date: "June 17, 2014",
          eventUrl: "/live.html",
          imgSrc: "/live.jpg",
          title: "Concert at LA",
          authorName: "Ilya Minin",
          description: "Event documentation",
        },
      ],
      "live",
    );

    assert.equal(ok, true);
    const row = target.children[0];
    assert.equal(row.className, "row eli-event-record eli-event-record-live");
    assert.equal(row.children[0].className, "col-md-1 text-center");
    assert.equal(row.children[1].className, "col-md-5");
    assert.equal(row.children[2].className, "col-md-6");
    assert.equal(row.children[2].children[0].tagName, "H3");
    assert.equal(
      row.children[2].children[0].children[0].textContent,
      "Concert at LA",
    );
    assert.equal(row.children[2].children[1].textContent, "Ilya Minin");
  });
});

test("multi-image event archive uses image titles instead of duplicate H2/H3 headings", async () => {
  await withFakeDocument((createTarget) => {
    const target = createTarget("events");
    const ok = createExhibitions(
      [
        {
          title: "Opening One",
          url: "/one.html",
          imgSrc: "/one.jpg",
          date: "2021",
        },
        {
          title: "Opening Two",
          url: "/two.html",
          imgSrc: "/two.jpg",
          date: "2022",
        },
      ],
      "events",
    );

    assert.equal(ok, true);
    for (const row of target.children.filter(
      (child) => child.tagName === "DIV",
    )) {
      assert.match(row.className, /eli-image-preview-group/);
      const column = row.children[0];
      assert.equal(
        column.children.some((child) => child.tagName === "H2"),
        false,
      );
      assert.equal(
        column.children.some((child) => child.tagName === "A"),
        true,
      );
    }
  });
});
