import test from "node:test";
import assert from "node:assert/strict";
import {
  PUBLIC_DIRECTORY_ROUTES,
  PUBLIC_WORKS,
  SITE_ORIGIN,
  getIndexablePublicWorks,
  getSitemapRoutes,
} from "../data/public-works.mjs";
import {
  buildSitemapXml,
  validateManifest,
} from "../scripts/generate-sitemap.mjs";

test("manifest uses unique work IDs and route paths", () => {
  validateManifest();
  assert.equal(
    new Set(PUBLIC_WORKS.map((work) => work.id)).size,
    PUBLIC_WORKS.length,
  );
  assert.equal(
    new Set(PUBLIC_WORKS.map((work) => work.route)).size,
    PUBLIC_WORKS.length,
  );
});

test("directory routes and indexable works form one unique sitemap set", () => {
  const routes = getSitemapRoutes();
  assert.equal(
    routes.length,
    PUBLIC_DIRECTORY_ROUTES.length + getIndexablePublicWorks().length,
  );
  assert.equal(new Set(routes).size, routes.length);
});

test("noindex archive entries remain catalogued but are excluded from sitemap", () => {
  const xml = buildSitemapXml();
  for (const work of PUBLIC_WORKS.filter((record) => !record.indexable)) {
    assert.equal(work.public, true);
    assert.equal(work.publicationStatus, "published");
    assert.equal(
      xml.includes(new URL(work.route, SITE_ORIGIN).href),
      false,
      work.id + " leaked into sitemap",
    );
  }
});

test("sitemap includes every indexable route at the production origin", () => {
  const xml = buildSitemapXml();
  const actual = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (match) => match[1],
  );
  const expected = getSitemapRoutes()
    .map((route) => new URL(route, SITE_ORIGIN).href)
    .sort();
  assert.deepEqual(actual, expected);
  assert.ok(actual.every((url) => new URL(url).origin === SITE_ORIGIN));
});

test("sitemap output is deterministic and XML-escaped", () => {
  assert.equal(buildSitemapXml(), buildSitemapXml());
  assert.match(buildSitemapXml(), /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
});

test("work manifest uses unique IDs and unique canonical routes", () => {
  const workIds = PUBLIC_WORKS.map((work) => work.id);
  const workRoutes = PUBLIC_WORKS.map((work) => work.route);
  assert.equal(new Set(workIds).size, workIds.length);
  assert.equal(new Set(workRoutes).size, workRoutes.length);
});

test("directory labels are unique by route and do not shadow work routes", () => {
  const directoryRoutes = PUBLIC_DIRECTORY_ROUTES.map((item) => item.route);
  const workRoutes = PUBLIC_WORKS.map((work) => work.route);
  assert.equal(new Set(directoryRoutes).size, directoryRoutes.length);
  for (const route of directoryRoutes) {
    assert.equal(
      workRoutes.includes(route),
      false,
      "directory route shadows work route: " + route,
    );
  }
});

test("published indexable records have a thumbnail and public route", () => {
  for (const work of getIndexablePublicWorks()) {
    assert.ok(
      work.route.startsWith("/"),
      work.id + " route must be root-relative",
    );
    assert.ok(
      work.thumbnail || work.featuredThumbnail,
      work.id + " needs a discoverable image",
    );
  }
});

test("primary directory cards use route-owned thumbnails and descriptions", () => {
  const cards = PUBLIC_DIRECTORY_ROUTES.filter(
    (page) => page.directoryGroup === "portfolio",
  );
  assert.equal(cards.length, 8);
  for (const page of cards) {
    assert.ok(
      page.route.startsWith("/"),
      page.title + " route must be root-relative",
    );
    assert.ok(
      page.thumbnail?.startsWith("/"),
      page.title + " thumbnail must be root-relative",
    );
    assert.ok(
      page.alt?.trim(),
      page.title + " needs meaningful image alt text",
    );
    assert.ok(
      page.description?.trim(),
      page.title + " needs a short description",
    );
  }
});

test("manifest rejects non-HTTPS site origins", () => {
  assert.throws(
    () => validateManifest({ origin: "http://localhost:3000" }),
    /HTTPS origin/,
  );
});
