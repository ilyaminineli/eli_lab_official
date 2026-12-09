import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildRouteDependencyInventory } from "../scripts/route-dependency-inventory.mjs";

test("inventory classifies all active routes and follows only reachable CSS and JavaScript", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "eli-site-inventory-"));
  const put = async (name, content = "") => {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, "utf8");
  };
  try {
    await put(
      "index.html",
      '<html><head><title>Home</title><meta name="description" content="Home"><link rel="canonical" href="https://elilab.vercel.app/"><link rel="stylesheet" href="/css/site.css"></head><body><main id="main-content"><h1>Home</h1></main><script src="/js/app.js"></script></body></html>',
    );
    await put(
      "html/category/nested.html",
      '<html><head><title>Nested</title><meta name="description" content="Nested"></head><body><main id="main-content" class="container" data-nxt-shell="v1"><h1>Nested</h1><img src="../../images/photo%20one.png"></main></body></html>',
    );
    await put(
      "html/legacy.html",
      '<html><head><title>Legacy</title><meta name="description" content="Legacy"><link rel="canonical" href="https://elilab.vercel.app/html/legacy.html"><meta name="robots" content="noindex, follow"></head><body><main id="main-content" class="container" data-nxt-shell="v1"><h1>Legacy</h1><a href="../missing.html">Missing</a></main></body></html>',
    );
    await put(
      "html/unclassified.html",
      '<html><head><title>Unclassified</title><meta name="description" content="Unclassified"><link rel="canonical" href="https://elilab.vercel.app/html/unclassified.html"></head><body><main id="main-content" class="container" data-nxt-shell="v1"><h1>Unclassified</h1></main></body></html>',
    );
    await put("old_pages/history.html", "<html><body>Historical</body></html>");
    await put(
      "templates/NXT_PAGE_TEMPLATE.html",
      "<html><body>Template</body></html>",
    );
    await put(
      "data/public-works.mjs",
      'export const records = [{ route: "/" }, { route: "/html/category/nested.html" }, { route: "/not-created.html" }];',
    );
    await put(
      "data/route-classifications.json",
      JSON.stringify({
        routes: [
          {
            route: "/html/legacy.html",
            indexable: false,
            sitemap: false,
            robots: "noindex, follow",
          },
        ],
      }),
    );
    await put(
      "docs/page-shell-exceptions.json",
      JSON.stringify({
        exceptions: [
          {
            path: "index.html",
            rule: "custom homepage shell",
            reason: "Distinct hero composition.",
            owner: "site maintainer",
            reviewAfter: "2027-06-09",
          },
        ],
      }),
    );
    await put(
      "css/site.css",
      '@import "../fonts/site.css"; .cover { background-image: url("../images/photo%20one.png"); }',
    );
    await put("fonts/site.css", "/* font declarations */");
    await put("images/photo one.png", "fixture");
    await put("js/app.js", 'import "../scripts/helper.js";');
    await put("scripts/helper.js", "export const ready = true;");
    await put("css/bootstrap.min copy.css", 'url("fonts/never-loaded.woff2")');
    await put(
      "tests/fixture.test.mjs",
      'const unused = "/not-a-real-test-asset.png";',
    );

    const report = buildRouteDependencyInventory(
      root,
      "https://elilab.vercel.app",
    );
    assert.deepEqual(report.activeRoutes, [
      "/",
      "/html/category/nested.html",
      "/html/legacy.html",
      "/html/unclassified.html",
    ]);
    assert.deepEqual(report.historicalPages, ["old_pages/history.html"]);
    assert.deepEqual(report.templates, ["templates/NXT_PAGE_TEMPLATE.html"]);
    assert.deepEqual(report.activeRoutesNotInManifest, [
      "/html/legacy.html",
      "/html/unclassified.html",
    ]);
    assert.deepEqual(report.unclassifiedActiveRoutes, [
      "/html/unclassified.html",
    ]);
    assert.deepEqual(report.staleRouteClassifications, []);
    assert.deepEqual(report.routeClassificationDrift, []);
    assert.deepEqual(report.unexceptedPagesWithoutNxtV1, []);
    assert.deepEqual(report.staleShellExceptions, []);
    assert.deepEqual(report.manifestRoutesWithoutPage, ["/not-created.html"]);
    assert.ok(
      report.dependencies.some(
        (item) =>
          item.scope === "css" &&
          item.exists &&
          item.resolved === "images/photo one.png",
      ),
    );
    assert.ok(
      report.dependencies.some(
        (item) =>
          item.scope === "javascript" &&
          item.exists &&
          item.resolved === "scripts/helper.js",
      ),
    );
    assert.ok(
      report.unresolvedLocalDependencies.some(
        (item) =>
          item.reference === "../missing.html" &&
          item.source === "html/legacy.html",
      ),
    );
    assert.ok(
      !report.unresolvedLocalDependencies.some(
        (item) => item.source === "css/bootstrap.min copy.css",
      ),
    );
    assert.ok(
      !report.dependencies.some(
        (item) => item.source === "tests/fixture.test.mjs",
      ),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
