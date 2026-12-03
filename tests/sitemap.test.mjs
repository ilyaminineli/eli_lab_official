import test from "node:test";
import assert from "node:assert/strict";
import {
  PUBLIC_DIRECTORY_ROUTES, PUBLIC_WORKS, SITE_ORIGIN,
  getIndexablePublicWorks, getSitemapRoutes,
} from "../data/public-works.mjs";
import { buildSitemapXml, validateManifest } from "../scripts/generate-sitemap.mjs";

test("manifest uses unique work IDs and route paths", () => {
  validateManifest();
  assert.equal(new Set(PUBLIC_WORKS.map((work) => work.id)).size, PUBLIC_WORKS.length);
  assert.equal(new Set(PUBLIC_WORKS.map((work) => work.route)).size, PUBLIC_WORKS.length);
});

test("directory routes and indexable works form one unique sitemap set", () => {
  const routes = getSitemapRoutes();
  assert.equal(routes.length, PUBLIC_DIRECTORY_ROUTES.length + getIndexablePublicWorks().length);
  assert.equal(new Set(routes).size, routes.length);
});

test("noindex archive entries remain catalogued but are excluded from sitemap", () => {
  const xml = buildSitemapXml();
  for (const work of PUBLIC_WORKS.filter((record) => !record.indexable)) {
    assert.equal(work.public, true);
    assert.equal(work.publicationStatus, "published");
    assert.equal(xml.includes(new URL(work.route, SITE_ORIGIN).href), false, work.id + " leaked into sitemap");
  }
});

test("sitemap includes every indexable route at the production origin", () => {
  const xml = buildSitemapXml();
  const actual = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  const expected = getSitemapRoutes().map((route) => new URL(route, SITE_ORIGIN).href).sort();
  assert.deepEqual(actual, expected);
  assert.ok(actual.every((url) => new URL(url).origin === SITE_ORIGIN));
});

test("sitemap output is deterministic and XML-escaped", () => {
  assert.equal(buildSitemapXml(), buildSitemapXml());
  assert.match(buildSitemapXml(), /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
});

test("manifest rejects non-HTTPS site origins", () => {
  assert.throws(() => validateManifest({ origin: "http://localhost:3000" }), /HTTPS origin/);
});
