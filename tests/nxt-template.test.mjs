import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const templatePath = path.join(root, "templates", "NXT_PAGE_TEMPLATE.html");
const docsPath = path.join(root, "docs", "NXT_PAGE_SYSTEM.md");
const contractPath = path.join(root, "docs", "PAGE_SHELL_CONTRACT.md");

function count(source, expression) {
  return [...source.matchAll(expression)].length;
}
function stripComments(source) {
  return source.replace(/<!--[\s\S]*?-->/g, "");
}
function instantiate(source, route, title, section, sectionIndexPath) {
  const directory = path.posix.dirname(route);
  const depth = directory === "." ? 0 : directory.split("/").length;
  const relativeRoot = depth ? "../".repeat(depth) : ".";
  return source
    .replaceAll("RELATIVE_ROOT", relativeRoot)
    .replaceAll("PAGE/PATH.html", route.replace(/^\//, ""))
    .replaceAll("SECTION_INDEX_PATH", sectionIndexPath)
    .replaceAll("WORK TITLE", title)
    .replaceAll("SECTION", section)
    .replaceAll("WORK TYPE", "Object work")
    .replaceAll("YEAR — only when confirmed", "2022")
    .replaceAll("YEAR", "2022")
    .replaceAll(
      "A factual, work-specific description based on verified source material.",
      "Verified example description.",
    )
    .replaceAll("WORK-IMAGE.png", "verified-example-work.png")
    .replaceAll(
      "Describe the actual visible image",
      "A verified example image description",
    )
    .replaceAll(
      "WORK DESCRIPTION — replace with verified text, or remove this paragraph.",
      "Verified description.",
    );
}
function assertUniqueMetadata(html) {
  assert.equal(count(html, /<title\b[^>]*>/gi), 1);
  assert.equal(count(html, /<meta\s+name="description"/gi), 1);
  assert.equal(count(html, /<link\s+rel="canonical"/gi), 1);
  assert.equal(count(html, /<meta\s+property="og:url"/gi), 1);
  assert.equal(count(html, /<meta\s+property="og:title"/gi), 1);
  assert.equal(count(html, /<meta\s+property="og:description"/gi), 1);
  assert.equal(count(html, /<meta\s+name="twitter:title"/gi), 1);
  assert.equal(count(html, /<meta\s+name="twitter:description"/gi), 1);
}

test("NXT template keeps one versioned shell and all five optional patterns in comments", async () => {
  const source = await readFile(templatePath, "utf8");
  const active = stripComments(source);
  for (const name of [
    "project-detail",
    "photo-series",
    "collaboration",
    "performance",
    "exhibition",
  ]) {
    assert.ok(
      source.includes('data-nxt-pattern="' + name + '"'),
      "missing pattern " + name,
    );
  }
  assert.equal(count(active, /<!doctype\s+html/gi), 1);
  for (const tag of ["html", "head", "body", "main", "nav", "h1", "footer"]) {
    assert.equal(
      count(active, new RegExp("<" + tag + "\\b", "gi")),
      1,
      "one active <" + tag + ">",
    );
  }
  for (const tag of ["html", "head", "body", "main", "footer"]) {
    assert.equal(
      count(active, new RegExp("</" + tag + "\\s*>", "gi")),
      1,
      "one closing </" + tag + ">",
    );
  }
  assert.equal(
    count(active, /<section\b/gi),
    1,
    "only the active project-detail section remains",
  );
  assert.equal(
    count(active, /<\/section\s*>/gi),
    1,
    "optional snippets stay commented out",
  );
  const main = active.match(/<main\b[^>]*>/i)?.[0] || "";
  assert.match(main, /id="main-content"/);
  assert.match(main, /class="[^"]*\bcontainer\b/);
  assert.match(main, /data-nxt-shell="v1"/);
  assert.match(
    active,
    /<h1\b[^>]*class="page-header"[^>]*>\s*WORK TITLE\s*<\/h1>/i,
  );

  for (const stylesheet of [
    "css/bootstrap.min.css",
    "css/modern-business.css",
    "font-awesome/css/font-awesome.min.css",
  ]) {
    const escaped = stylesheet.replaceAll(".", "\\.");
    assert.equal(
      count(active, new RegExp('href="RELATIVE_ROOT/' + escaped + '"', "g")),
      1,
    );
  }
  const scripts = [...active.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map(
    (match) => match[1],
  );
  assert.deepEqual(scripts, [
    "RELATIVE_ROOT/js/jquery.js",
    "RELATIVE_ROOT/js/bootstrap.min.js",
    "RELATIVE_ROOT/js/nav-menu.js",
    "RELATIVE_ROOT/js/breadcrumb.js",
    "RELATIVE_ROOT/js/breadcrumb-map.js",
  ]);
  assert.doesNotMatch(
    active,
    /\sstyle=/i,
    "shared shell must not carry inline styling",
  );
});

test("NXT placeholder substitution resolves from root, category and nested-detail depths", async () => {
  const source = await readFile(templatePath, "utf8");
  const destinations = [
    ["new-work.html", "Root work", "Projects", "html/projects/all.html"],
    ["html/projects/new-work.html", "Category work", "Projects", "all.html"],
    [
      "html/projects/games/new-work.html",
      "Nested work",
      "Games",
      "../games.html",
    ],
  ];
  for (const [route, title, section, sectionIndexPath] of destinations) {
    const rendered = instantiate(
      source,
      route,
      title,
      section,
      sectionIndexPath,
    );
    const active = stripComments(rendered);
    assert.doesNotMatch(
      active,
      /RELATIVE_ROOT|PAGE\/PATH\.html|SECTION_INDEX_PATH/,
    );
    for (const placeholder of [
      "WORK TITLE",
      "WORK TYPE",
      "WORK-IMAGE.png",
      "Describe the actual visible image",
      "A factual, work-specific description based on verified source material.",
      "YEAR",
      "SECTION",
      "WORK DESCRIPTION",
    ]) {
      assert.ok(
        !active.includes(placeholder),
        "published copy retains placeholder: " + placeholder,
      );
    }
    assertUniqueMetadata(active);
    assert.ok(active.includes('<h1 class="page-header">' + title + "</h1>"));
    assert.match(active, /data-nxt-shell="v1"/);
    const canonical = active.match(
      /<link\s+rel="canonical"\s+href="([^"]+)"/i,
    )?.[1];
    const ogUrl = active.match(
      /<meta\s+property="og:url"\s+content="([^"]+)"/i,
    )?.[1];
    const expectedUrl = "https://elilab.vercel.app/" + route;
    assert.equal(canonical, expectedUrl);
    assert.equal(ogUrl, expectedUrl);

    const directory = path.posix.dirname(route);
    const prefix =
      directory === "." ? "./" : "../".repeat(directory.split("/").length);
    for (const target of [
      "css/bootstrap.min.css",
      "css/modern-business.css",
      "font-awesome/css/font-awesome.min.css",
      "js/jquery.js",
      "js/bootstrap.min.js",
      "js/nav-menu.js",
      "js/breadcrumb.js",
      "js/breadcrumb-map.js",
    ]) {
      await access(path.resolve(root, directory, prefix + target));
    }
    await access(path.resolve(root, directory, prefix + "index.html"));
    await access(path.resolve(root, directory, sectionIndexPath));
  }
});

test("NXT documentation and page-shell contract describe the same canonical rules", async () => {
  const [docs, contract] = await Promise.all([
    readFile(docsPath, "utf8"),
    readFile(contractPath, "utf8"),
  ]);
  for (const name of [
    "Project detail",
    "Photo series",
    "Collaboration profile",
    "Performance record",
    "Exhibition record",
  ]) {
    assert.ok(docs.includes(name), "NXT documentation must include " + name);
  }
  assert.match(
    docs,
    /templates\/NXT_PAGE_TEMPLATE\.html is the canonical source/,
  );
  assert.match(docs, /data-nxt-shell="v1"/);
  assert.match(contract, /docs\/page-shell-exceptions\.json/);
  assert.match(contract, /relative asset paths/);
});
