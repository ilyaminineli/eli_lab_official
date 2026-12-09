import assert from "node:assert/strict";
import test from "node:test";
import { createCollaboratorsList } from "../js/collaborators.js";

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
  append(...children) {
    children.forEach((child) => this.children.push(child));
  }
  replaceChildren(...children) {
    this.children = [];
    children.forEach((child) => this.appendChild(child));
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
}

test("collaborator renderer preserves linked names and roles as safe text", () => {
  const previous = globalThis.document;
  const target = new FakeElement("div");
  globalThis.document = {
    getElementById(id) {
      return id === "collaborators" ? target : null;
    },
    createElement(tag) {
      return new FakeElement(tag);
    },
  };

  try {
    const ok = createCollaboratorsList(
      [
        {
          name: "<img src=x onerror=alert(1)>",
          href: "/person.html",
          role: "Animator",
        },
        { name: "Unlinked collaborator", role: "Sound" },
        null,
        { role: "Role without a named person" },
      ],
      "collaborators",
    );
    assert.equal(ok, true);
    assert.equal(target.children.length, 2);

    const linked = target.children[0];
    assert.equal(linked.tagName, "P");
    assert.equal(linked.children[0].tagName, "A");
    assert.equal(linked.children[0].href, "/person.html");
    assert.equal(linked.children[0].children[0].tagName, "STRONG");
    assert.equal(
      linked.children[0].children[0].textContent,
      "<img src=x onerror=alert(1)>",
    );
    assert.equal(linked.children[1], " — Animator");

    const plain = target.children[1];
    assert.equal(plain.children[0].tagName, "STRONG");
    assert.equal(plain.children[0].textContent, "Unlinked collaborator");
    assert.equal(plain.children[1], " — Sound");
    assert.equal(createCollaboratorsList(null, "collaborators"), true);
    assert.equal(target.children.length, 0);
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
