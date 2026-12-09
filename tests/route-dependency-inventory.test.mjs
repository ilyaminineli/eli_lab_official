import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildRouteDependencyInventory } from "../scripts/route-dependency-inventory.mjs";

test("inventory separates active, historical and template pages and resolves nested assets", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "eli-site-inventory-"));
  const put = async (name, content = "") => {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, "utf8");
  };
  try {
    await put("index.html", '<html><head><title>Home</title><meta name="description" content="Home"><link rel="canonical" href="https://elilab.vercel.app/"><link rel="stylesheet" href="/css/site.css"></head><body><main id="main-content" data-nxt-shell="v1"><h1>Home</h1></main><script src="/js/app.js"></script></body></html>');
    await put("html/category/nested.html", '<html><head><title>Nested</title><meta name="description" content="Nested"></head><body><main><h1>Nested</h1><img src="../../images/photo%20one.png"></main></body></html>');
    await put("html/legacy.html", '<html><head><title>Legacy</title><meta name="description" content="Legacy"></head><body><main><h1>Legacy</h1><a href="../missing.html">Missing</a></main></body></html>');
    await put("old_pages/history.html", "<html><body>Historical</body></html>");
    await put("templates/NXT_PAGE_TEMPLATE.html", "<html><body>Template</body></html>");
    await put("data/public-works.mjs", 'export const records = [{ route: "/" }, { route: "/html/category/nested.html" }, { route: "/not-created.html" }];');
    await put("css/site.css", '@import "../fonts/site.css"; .cover { background-image: url("../images/photo%20one.png"); }');
    await put("fonts/site.css", "/* font declarations */");
    await put("images/photo one.png", "fixture");
    await put("js/app.js", 'import "../scripts/helper.js";');
    await put("scripts/helper.js", "export const ready = true;");

    const report = buildRouteDependencyInventory(root, "https://elilab.vercel.app");
    assert.deepEqual(report.activeRoutes, ["/", "/html/category/nested.html", "/html/legacy.html"]);
    assert.deepEqual(report.historicalPages, ["old_pages/history.html"]);
    assert.deepEqual(report.templates, ["templates/NXT_PAGE_TEMPLATE.html"]);
    assert.deepEqual(report.activeRoutesNotInManifest, ["/html/legacy.html"]);
    assert.deepEqual(report.manifestRoutesWithoutPage, ["/not-created.html"]);
    assert.equal(report.summary.activePages, 3);
    assert.ok(report.dependencies.some((item) => item.scope === "css" && item.exists && item.resolved === "images/photo one.png"));
    assert.ok(report.dependencies.some((item) => item.scope === "javascript" && item.exists && item.resolved === "scripts/helper.js"));
    assert.ok(report.unresolvedLocalDependencies.some((item) => item.reference === "../missing.html" && item.source === "html/legacy.html"));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
