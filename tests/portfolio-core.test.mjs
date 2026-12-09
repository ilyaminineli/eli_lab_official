import test from "node:test";
import assert from "node:assert/strict";
import { normalizePortfolioItem } from "../js/portfolio-core.js";

test("normalizes current manifest fields without losing legacy aliases", () => {
  const result = normalizePortfolioItem({
    id: "no-skin",
    category: "installation",
    titleJa: "ノー・スキン",
    hoverTitleEn: "",
    title: "No Skin",
    route: "/works/no-skin.html",
    thumbnail: "/images/no-skin.png",
    alt: "Plastic bust and lamp",
    description: "Object work",
    year: "2022",
    medium: "installation",
  });
  assert.deepEqual(result, {
    id: "no-skin",
    category: "installation",
    titleJa: "ノー・スキン",
    hoverTitleEn: "",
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

test("supports url, image, src, summary and date-label aliases", () => {
  const result = normalizePortfolioItem({
    url: "work.html",
    src: "work.jpg",
    summary: "Archive record",
    dateLabel: "2021",
  });
  assert.equal(result.link, "work.html");
  assert.equal(result.image, "work.jpg");
  assert.equal(result.description, "Archive record");
  assert.equal(result.year, "2021");
});

test("keeps missing routes and images absent instead of inventing destinations", () => {
  const result = normalizePortfolioItem({});
  assert.equal(result.link, "");
  assert.equal(result.image, "");
  assert.equal(result.alt, "");
});

test("accepts incomplete and non-object records without throwing", () => {
  assert.equal(normalizePortfolioItem(null).title, "Untitled work");
  assert.equal(normalizePortfolioItem("legacy").link, "");
  assert.equal(normalizePortfolioItem({ year: 0, title: "Dated" }).year, "0");
});
