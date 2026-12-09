import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildArtisticContentAudit } from "../scripts/artistic-content-audit.mjs";

test("artistic audit distinguishes file presence from generic and shared previews", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "eli-art-audit-"));
  const put = async (name, content = "") => {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, "utf8");
  };
  try {
    await put("images/shared.png", "preview");
    await put("images/workinprogress 750x500.png", "placeholder");
    await put(
      "html/work-a.html",
      '<html><head><title>Work A</title></head><body><main><h1>Work A</h1><img src="../images/shared.png" alt="A work image"></main></body></html>',
    );
    await put(
      "html/work-b.html",
      '<html><head><title>Work B</title></head><body><main><h1>Work B</h1><img src="../images/shared.png" alt=""></main></body></html>',
    );
    await put(
      "html/work-c.html",
      '<html><head><title>Work C</title></head><body><main><h1>Work C</h1><img src="../images/workinprogress%20750x500.png" alt="Archive placeholder"></main></body></html>',
    );

    const report = buildArtisticContentAudit({
      root,
      works: [
        {
          id: "a",
          title: "Work A",
          route: "/html/work-a.html",
          thumbnail: "/images/shared.png",
          public: true,
          indexable: true,
        },
        {
          id: "b",
          title: "Work B",
          route: "/html/work-b.html",
          thumbnail: "/images/shared.png",
          public: true,
          indexable: true,
        },
        {
          id: "c",
          title: "Work C",
          route: "/html/work-c.html",
          thumbnail: "/images/workinprogress 750x500.png",
          public: true,
          indexable: false,
        },
      ],
    });
    assert.equal(report.summary.pagesPresent, 3);
    assert.equal(report.summary.missingThumbnails, 0);
    assert.equal(report.summary.genericPlaceholderThumbnails, 1);
    assert.deepEqual(report.sharedThumbnails, [
      { file: "images/shared.png", workIds: ["a", "b"] },
    ]);
    assert.equal(report.records[1].page.emptyAltCount, 1);
    assert.match(report.evidenceBoundary, /do not verify artwork identity/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("artistic audit reports absent pages, thumbnails and local page images", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "eli-art-audit-"));
  const put = async (name, content = "") => {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, "utf8");
  };
  try {
    await put(
      "html/incomplete.html",
      '<html><head><title>Incomplete</title></head><body><h1>Incomplete</h1><img src="../images/missing.png" alt="Missing source"></body></html>',
    );
    const report = buildArtisticContentAudit({
      root,
      works: [
        {
          id: "present",
          title: "Incomplete",
          route: "/html/incomplete.html",
          thumbnail: "/images/no-thumbnail.png",
        },
        {
          id: "missing",
          title: "Missing page",
          route: "/html/missing.html",
          thumbnail: null,
        },
      ],
    });
    assert.equal(report.summary.missingPages, 1);
    assert.equal(report.summary.missingThumbnails, 1);
    assert.equal(report.summary.brokenPageImages, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("artistic audit resolves browser-style root-clamped paths from deeply nested pages", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "eli-art-audit-nested-"));
  const put = async (name, content = "") => {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, "utf8");
  };
  try {
    await put("images/root-preview.png", "preview");
    await put(
      "html/extra/art_practice/nested/painting.html",
      '<html><body><img src="../../../../images/root-preview.png" alt="Root asset"></body></html>',
    );
    const report = buildArtisticContentAudit({
      root,
      works: [
        {
          id: "nested-work",
          title: "Nested work",
          route: "/html/extra/art_practice/nested/painting.html",
          thumbnail: "/images/root-preview.png",
        },
      ],
    });
    assert.equal(report.summary.pagesPresent, 1);
    assert.equal(report.summary.missingThumbnails, 0);
    assert.equal(report.summary.brokenPageImages, 0);
    assert.equal(
      report.records[0].page.images[0].file,
      "images/root-preview.png",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
