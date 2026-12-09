import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";

const root = process.cwd();
const htmlRoot = join(root, "html");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const target = join(directory, entry.name);
      if (entry.isDirectory()) return walk(target);
      return entry.isFile() && entry.name.toLowerCase().endsWith(".html")
        ? [target]
        : [];
    }),
  );
  return nested.flat();
}

function count(source, regex) {
  return [...source.matchAll(regex)].length;
}

function tagAttributes(tag) {
  const attrs = {};
  for (const item of tag.matchAll(
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(["'])(.*?)\2/g,
  )) {
    attrs[item[1].toLowerCase()] = item[3];
  }
  return attrs;
}

function scriptSources(html) {
  return [
    ...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1[^>]*>/gi),
  ].map((match) => match[2]);
}

function divBalance(html) {
  const visible = html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const stack = [];
  const extras = [];

  for (const match of visible.matchAll(/<\/?div\b[^>]*>/gi)) {
    if (/^<\//.test(match[0])) {
      if (stack.length) stack.pop();
      else extras.push(match[0]);
    } else {
      stack.push(match[0]);
    }
  }
  return { unclosed: stack.length, extraClosures: extras.length };
}

async function localReferenceExists(reference, sourceFile) {
  if (!reference || /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(reference))
    return true;

  let pathname;
  try {
    pathname = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
  } catch {
    return false;
  }
  if (!pathname) return true;

  const target = pathname.startsWith("/")
    ? resolve(root, "." + pathname)
    : resolve(dirname(sourceFile), pathname);
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

test("active HTML pages retain one balanced shell and valid shared dependencies", async () => {
  const files = [join(root, "index.html"), ...(await walk(htmlRoot))];
  const failures = [];

  for (const file of files) {
    const html = await readFile(file, "utf8");
    const label = relative(root, file);
    const stripped = html.replace(/<!--[\s\S]*?-->/g, "");
    const pageErrors = [];

    for (const [name, regex] of [
      ["doctype", /<!doctype\s+html/gi],
      ["html", /<html\b/gi],
      ["head", /<head\b/gi],
      ["body", /<body\b/gi],
      ["main", /<main\b/gi],
      ["nav#main-nav", /<nav\b(?=[^>]*\bid=["']main-nav["'])[^>]*>/gi],
      ["h1", /<h1\b/gi],
      ["footer", /<footer\b/gi],
    ]) {
      const actual = count(stripped, regex);
      if (actual !== 1) pageErrors.push(name + " count " + actual);
    }

    for (const tag of ["html", "head", "body", "main", "footer"]) {
      const closing = count(stripped, new RegExp("</" + tag + "\\s*>", "gi"));
      if (closing !== 1)
        pageErrors.push("closing </" + tag + "> count " + closing);
    }

    const h1 = [...stripped.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    const h1Text = h1[0]?.[1]
      ?.replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();
    if (!h1Text) pageErrors.push("empty or missing H1");

    const mainOpen = stripped.indexOf("<main");
    const mainClose = stripped.indexOf("</main>");
    const h1Open = stripped.indexOf("<h1");
    const footerOpen = stripped.indexOf("<footer");
    const footerClose = stripped.indexOf("</footer>");
    if (!(
      mainOpen < h1Open &&
      h1Open < footerOpen &&
      footerOpen < footerClose &&
      footerClose < mainClose
    )) {
      pageErrors.push("H1/footer must remain inside #main-content");
    }

    const shell = stripped.match(/<main\b[^>]*>/i)?.[0] || "";
    if (!/\bid=["']main-content["']/i.test(shell))
      pageErrors.push("main lacks #main-content");

    const divs = divBalance(html);
    if (divs.unclosed || divs.extraClosures)
      pageErrors.push("unbalanced divs " + JSON.stringify(divs));

    const sources = scriptSources(html);
    const duplicates = [
      ...new Set(
        sources.filter((source, index) => sources.indexOf(source) !== index),
      ),
    ];
    if (duplicates.length)
      pageErrors.push("duplicate script sources " + duplicates.join(", "));

    const jquery = sources.findIndex((source) =>
      /(?:^|\/)jquery(?:\.min)?\.js(?:[?#]|$)/i.test(source),
    );
    const bootstrap = sources.findIndex((source) =>
      /(?:^|\/)bootstrap(?:\.min)?\.js(?:[?#]|$)/i.test(source),
    );
    const navigation = sources.findIndex((source) =>
      /(?:^|\/)nav-menu\.js(?:[?#]|$)/i.test(source),
    );
    if (jquery < 0 || bootstrap < 0 || navigation < 0)
      pageErrors.push("missing jQuery, Bootstrap or nav-menu dependency");
    else if (!(jquery < bootstrap && bootstrap < navigation))
      pageErrors.push(
        "shared scripts are not in jQuery → Bootstrap → navigation order",
      );

    for (const source of sources) {
      if (!(await localReferenceExists(source, file)))
        pageErrors.push("missing script " + source);
    }

    for (const match of html.matchAll(/\bfrom\s+(["'])(\.{1,2}\/[^"']+)\1/g)) {
      if (!(await localReferenceExists(match[2], file)))
        pageErrors.push("missing module " + match[2]);
    }

    if (pageErrors.length) failures.push({ page: label, errors: pageErrors });
  }

  assert.deepEqual(
    failures,
    [],
    "active page shells/dependencies drifted:\n" +
      JSON.stringify(failures, null, 2),
  );
});
