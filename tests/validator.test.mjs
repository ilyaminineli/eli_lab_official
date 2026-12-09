import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import {
  SITE_ORIGIN,
  PUBLIC_DIRECTORY_ROUTES,
  PUBLIC_WORKS,
  getSitemapRoutes,
} from "../data/public-works.mjs";
import { buildSitemapXml } from "../scripts/generate-sitemap.mjs";

const repoRoot = new URL("..", import.meta.url).pathname;

function page(route, indexable) {
  const canonical = new URL(route, SITE_ORIGIN).href;
  const robots = indexable ? "index, follow" : "noindex, follow";
  const title =
    route === "/"
      ? "Home"
      : route
          .split("/")
          .at(-1)
          .replace(/\.html$/, "");
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' +
    title +
    '</title><meta name="description" content="Fixture page for ' +
    title +
    '."><meta name="robots" content="' +
    robots +
    '"><link rel="stylesheet" href="/css/modern-business.css">' +
    '<link rel="canonical" href="' +
    canonical +
    '"><meta property="og:type" content="website"><meta property="og:site_name" content="eli_lab">' +
    '<meta property="og:url" content="' +
    canonical +
    '"><meta name="twitter:card" content="summary">' +
    "</head><body><main><h1>" +
    title +
    "</h1></main></body></html>"
  );
}

test("validator accepts a complete fixture and rejects missing page metadata", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "elilab-phase2-"));
  try {
    // The generated fixture pages link to the shared stylesheet. Supply that
    // local dependency so reference validation tests page links, not fixture
    // omissions.
    await mkdir(join(fixture, "css"), { recursive: true });
    await writeFile(
      join(fixture, "css/modern-business.css"),
      "/* fixture stylesheet */",
    );
    const nonindexable = PUBLIC_WORKS.filter(
      (work) =>
        work.public &&
        work.publicationStatus === "published" &&
        !work.indexable,
    );
    for (const route of [
      ...getSitemapRoutes(),
      ...nonindexable.map((work) => work.route),
    ]) {
      const record = nonindexable.find((work) => work.route === route);
      const file = join(
        fixture,
        route === "/" ? "index.html" : route.replace(/^\/+/, ""),
      );
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, page(route, !record));
    }
    const publicImages = new Set([
      ...PUBLIC_WORKS.filter((work) => work.thumbnail).map(
        (work) => work.thumbnail,
      ),
      ...PUBLIC_DIRECTORY_ROUTES.filter((page) => page.thumbnail).map(
        (page) => page.thumbnail,
      ),
    ]);
    for (const image of publicImages) {
      const file = join(fixture, image.replace(/^\/+/, ""));
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, "fixture image placeholder");
    }
    await writeFile(
      join(fixture, "robots.txt"),
      "User-agent: *\nAllow: /\nSitemap: " +
        new URL("/sitemap.xml", SITE_ORIGIN).href +
        "\n",
    );
    await writeFile(join(fixture, "sitemap.xml"), buildSitemapXml());
    const script = join(repoRoot, "scripts/validate-site.mjs");
    const options = {
      cwd: repoRoot,
      env: { ...process.env, SITE_ROOT: fixture },
      encoding: "utf8",
    };
    const good = spawnSync(process.execPath, [script], options);
    assert.equal(good.status, 0, good.stdout + "\n" + good.stderr);
    assert.match(good.stdout, /"failures": 0/);
    await writeFile(
      join(fixture, "index.html"),
      "<!doctype html><html><head><title>Broken</title></head></html>",
    );
    const bad = spawnSync(process.execPath, [script], options);
    assert.notEqual(
      bad.status,
      0,
      "validator should fail when a public route loses required metadata",
    );
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});
