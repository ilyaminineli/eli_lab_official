import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const root = process.cwd();
const templatePath = join(root, "templates", "NXT_PAGE_TEMPLATE.html");
const docsPath = join(root, "docs", "NXT_PAGE_SYSTEM.md");

function count(source, expression) {
  return [...source.matchAll(expression)].length;
}

function stripComments(source) {
  return source.replace(/<!--[\s\S]*?-->/g, "");
}

test("NXT template keeps one versioned, complete page shell", async () => {
  const source = await readFile(templatePath, "utf8");
  const active = stripComments(source);

  assert.match(source, /NXT PATTERN: PROJECT DETAIL/);
  for (const name of [
    "photo-series",
    "collaboration",
    "performance",
    "exhibition",
  ]) {
    assert.ok(
      source.includes('data-nxt-pattern="' + name + '"'),
      "canonical template must retain the " + name + " pattern",
    );
  }

  assert.equal(count(active, /<!doctype\s+html/gi), 1, "one doctype");
  for (const tag of ["html", "head", "body", "main", "nav", "h1", "footer"]) {
    assert.equal(
      count(active, new RegExp("<" + tag + "\\b", "gi")),
      1,
      "one active <" + tag + "> element",
    );
  }
  for (const tag of ["html", "head", "body", "main", "footer"]) {
    assert.equal(
      count(active, new RegExp("</" + tag + "\\s*>", "gi")),
      1,
      "one closing </" + tag + "> element",
    );
  }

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
    assert.equal(
      count(active, new RegExp('href="RELATIVE_ROOT/' + stylesheet.replaceAll(".", "\\.") + '"', "g")),
      1,
      stylesheet + " must be referenced exactly once",
    );
  }

  const scripts = [
    ...active.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi),
  ].map((match) => match[1]);
  assert.deepEqual(scripts, [
    "RELATIVE_ROOT/js/jquery.js",
    "RELATIVE_ROOT/js/bootstrap.min.js",
    "RELATIVE_ROOT/js/nav-menu.js",
    "RELATIVE_ROOT/js/breadcrumb.js",
    "RELATIVE_ROOT/js/breadcrumb-map.js",
  ]);
  assert.doesNotMatch(active, /\sstyle=/i, "shared shell must not carry inline styling");
  assert.match(active, /RELATIVE_ROOT/);
  assert.match(active, /PAGE\/PATH\.html/);
});

test("NXT guidance documents the same five content patterns", async () => {
  const docs = await readFile(docsPath, "utf8");
  for (const name of [
    "Project detail",
    "Photo series",
    "Collaboration profile",
    "Performance record",
    "Exhibition record",
  ]) {
    assert.ok(docs.includes(name), "documentation must include " + name);
  }
  assert.match(docs, /templates\/NXT_PAGE_TEMPLATE\.html is the canonical source/);
  assert.match(docs, /data-nxt-shell="v1"/);
});
