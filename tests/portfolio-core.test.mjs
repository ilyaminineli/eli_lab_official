import test from "node:test";
import assert from "node:assert/strict";
import { normalizePortfolioItem } from "../js/portfolio-core.js";

test("normalizes current manifest fields without losing work metadata", () => {
  const result = normalizePortfolioItem({
    title: "No Skin",
    route: "/works/no-skin.html",
    thumbnail: "/images/no-skin.png",
    alt: "Plastic bust and lamp",
    description: "Object work",
    year: "2022",
    medium: "installation",
  });

  assert.deepEqual(result, {
    title: "No Skin",
    link: "/works/no-skin.html",
    image: "/images/no-skin.png",
    alt: "Plastic bust and lamp",
    description: "Object work",
    year: "2022",
    medium: "installation",
  });
});

test("normalizes legacy NXT renderer fields", () => {
  const result = normalizePortfolioItem({
    title: "Portraits",
    link: "../portraits.html",
    imgSrc: "../images/portrait.png",
    imgAlt: "Portrait series",
  });

  assert.equal(result.link, "../portraits.html");
  assert.equal(result.image, "../images/portrait.png");
  assert.equal(result.alt, "Portrait series");
});

test("supports url/image aliases and safe fallbacks", () => {
  const result = normalizePortfolioItem({
    url: "work.html",
    image: "work.jpg",
  });

  assert.equal(result.title, "Untitled work");
  assert.equal(result.link, "work.html");
  assert.equal(result.image, "work.jpg");
  assert.equal(result.alt, "");
  assert.equal(result.description, "");
});

test("does not invent missing routes or images", () => {
  const result = normalizePortfolioItem({});
  assert.equal(result.link, "#");
  assert.equal(result.image, "");
});
