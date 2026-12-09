#!/usr/bin/env node
/**
 * Source-backed artistic content audit.
 *
 * Checks each PUBLIC_WORKS record against its local page and declared
 * thumbnail files. File presence is not proof that a thumbnail depicts the
 * named work; shared/generic previews are reported for editorial review.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PUBLIC_WORKS, SITE_ORIGIN } from "../data/public-works.mjs";

const DEFAULT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(
    /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g,
  )) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return result;
}

function decodePath(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function localFile(value, root, sourceFile = null, siteOrigin = SITE_ORIGIN) {
  if (!value || /^(?:[a-z][a-z\d+.-]*:|\/\/|data:|blob:|#)/i.test(value)) {
    return {
      local: false,
      exists: true,
      file: null,
      kind: "external-or-empty",
    };
  }

  // Resolve like a browser URL. Excess ".." path segments clamp at the origin
  // root; resolving them with path.resolve() against the local directory would
  // incorrectly report valid root-relative site assets as outside the repo.
  const sourcePath = sourceFile
    ? "/" + path.relative(root, sourceFile).split(path.sep).join("/")
    : "/";
  let targetUrl;
  try {
    targetUrl = new URL(value, new URL(sourcePath, siteOrigin + "/"));
  } catch {
    return { local: true, exists: false, file: null, kind: "invalid-url" };
  }
  if (targetUrl.origin !== new URL(siteOrigin).origin) {
    return { local: false, exists: true, file: null, kind: "external" };
  }

  const pathname = decodePath(targetUrl.pathname);
  const candidate = path.resolve(root, "." + pathname);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) {
    return { local: true, exists: false, file: null, kind: "outside-root" };
  }
  return {
    local: true,
    exists: fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
    file: candidate,
    kind: String(value).startsWith("/") ? "root-relative" : "page-relative",
  };
}

function textFromMarkup(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function routeFile(route, root) {
  const decoded = decodePath(String(route || "/").split(/[?#]/, 1)[0]);
  const pathname = decoded === "/" ? "/index.html" : decoded;
  const candidate = path.resolve(root, "." + pathname);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) return null;
  return candidate;
}

function thumbnailReport(work, root, siteOrigin) {
  const fields = ["thumbnail", "featuredThumbnail"];
  return fields.flatMap((field) => {
    const value = work[field];
    if (!value) return [];
    const resolved = localFile(value, root, null, siteOrigin);
    const isGeneric = /(?:^|\/)workinprogress(?:[ ._-]|$)/i.test(String(value));
    return [
      {
        field,
        value,
        local: resolved.local,
        exists: resolved.exists,
        file: resolved.file
          ? path.relative(root, resolved.file).split(path.sep).join("/")
          : null,
        genericPlaceholderByFilename: isGeneric,
      },
    ];
  });
}

export function buildArtisticContentAudit(options = {}) {
  const root = path.resolve(options.root || DEFAULT_ROOT);
  const origin = options.siteOrigin || SITE_ORIGIN;
  const works = Array.isArray(options.works) ? options.works : PUBLIC_WORKS;
  const records = [];
  const thumbnailOwners = new Map();

  for (const work of works) {
    const file = routeFile(work.route, root);
    const pageExists = Boolean(
      file && fs.existsSync(file) && fs.statSync(file).isFile(),
    );
    let page = null;
    if (pageExists) {
      const source = fs.readFileSync(file, "utf8");
      const active = source.replace(/<!--[\s\S]*?-->/g, "");
      const h1 = active.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "";
      const title =
        active.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
      const imageElements = [...active.matchAll(/<img\b[^>]*>/gi)].map(
        (match) => {
          const attrs = attributes(match[0]);
          const resolved = localFile(attrs.src, root, file, origin);
          return {
            src: attrs.src || "",
            alt: attrs.alt || "",
            local: resolved.local,
            exists: resolved.exists,
            file: resolved.file
              ? path.relative(root, resolved.file).split(path.sep).join("/")
              : null,
          };
        },
      );
      page = {
        file: path.relative(root, file).split(path.sep).join("/"),
        title: textFromMarkup(title),
        h1: textFromMarkup(h1),
        imageCount: imageElements.length,
        images: imageElements,
        emptyAltCount: imageElements.filter((image) => !image.alt.trim())
          .length,
        missingLocalImages: imageElements.filter(
          (image) => image.local && !image.exists,
        ),
      };
    }

    const thumbnails = thumbnailReport(work, root, origin);
    for (const thumbnail of thumbnails) {
      if (!thumbnail.local || !thumbnail.file) continue;
      if (!thumbnailOwners.has(thumbnail.file))
        thumbnailOwners.set(thumbnail.file, new Set());
      thumbnailOwners.get(thumbnail.file).add(work.id);
    }

    records.push({
      id: work.id,
      title: work.title,
      route: work.route,
      category: work.category || "",
      publicationStatus: work.publicationStatus || "",
      public: work.public === true,
      indexable: work.indexable === true,
      showInDirectory: work.showInDirectory === true,
      featured: work.featured === true,
      pageExists,
      thumbnails,
      page,
    });
  }

  const missingPages = records.filter((record) => !record.pageExists);
  const missingThumbnails = records.flatMap((record) =>
    record.thumbnails
      .filter((thumbnail) => thumbnail.local && !thumbnail.exists)
      .map((thumbnail) => ({
        id: record.id,
        route: record.route,
        ...thumbnail,
      })),
  );
  const genericPlaceholders = records.flatMap((record) =>
    record.thumbnails
      .filter((thumbnail) => thumbnail.genericPlaceholderByFilename)
      .map((thumbnail) => ({
        id: record.id,
        title: record.title,
        route: record.route,
        ...thumbnail,
      })),
  );
  const brokenPageImages = records.flatMap((record) =>
    (record.page?.missingLocalImages || []).map((image) => ({
      id: record.id,
      route: record.route,
      ...image,
    })),
  );
  const sharedThumbnails = [...thumbnailOwners.entries()]
    .filter(([, owners]) => owners.size > 1)
    .map(([file, owners]) => ({ file, workIds: [...owners].sort() }))
    .sort((a, b) => a.file.localeCompare(b.file));

  const summary = {
    works: records.length,
    pagesPresent: records.filter((record) => record.pageExists).length,
    missingPages: missingPages.length,
    declaredThumbnailFiles: records.reduce(
      (sum, record) => sum + record.thumbnails.length,
      0,
    ),
    declaredThumbnailFilesPresent: records.reduce(
      (sum, record) =>
        sum +
        record.thumbnails.filter((item) => item.local && item.exists).length,
      0,
    ),
    missingThumbnails: missingThumbnails.length,
    genericPlaceholderThumbnails: genericPlaceholders.length,
    sharedThumbnailGroups: sharedThumbnails.length,
    pagesWithImages: records.filter((record) => record.page?.imageCount > 0)
      .length,
    pagesWithNoStaticImages: records.filter(
      (record) => record.page && record.page.imageCount === 0,
    ).length,
    pageImagesWithEmptyAlt: records.reduce(
      (sum, record) => sum + (record.page?.emptyAltCount || 0),
      0,
    ),
    brokenPageImages: brokenPageImages.length,
    nonindexableRecords: records.filter(
      (record) => record.public && !record.indexable,
    ).length,
    nonDirectoryRecords: records.filter(
      (record) => record.public && !record.showInDirectory,
    ).length,
  };

  return {
    generatedAt: new Date().toISOString(),
    siteOrigin: origin,
    evidenceBoundary:
      "File presence and page references are structural evidence only; they do not verify artwork identity, authorship, date, medium, attribution or that an image depicts the titled work.",
    summary,
    records,
    missingPages,
    missingThumbnails,
    genericPlaceholders,
    sharedThumbnails,
    brokenPageImages,
  };
}

async function main() {
  const report = buildArtisticContentAudit();
  const outputIndex = process.argv.indexOf("--output");
  if (outputIndex >= 0 && process.argv[outputIndex + 1]) {
    const output = path.resolve(process.cwd(), process.argv[outputIndex + 1]);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, JSON.stringify(report, null, 2) + "\n", "utf8");
  }
  console.log(
    JSON.stringify(
      {
        summary: report.summary,
        missingPages: report.missingPages,
        missingThumbnails: report.missingThumbnails,
        genericPlaceholders: report.genericPlaceholders,
        sharedThumbnails: report.sharedThumbnails,
        brokenPageImages: report.brokenPageImages,
      },
      null,
      2,
    ),
  );
  if (
    report.summary.missingPages ||
    report.summary.missingThumbnails ||
    report.summary.brokenPageImages
  ) {
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(
      "Artistic content audit failed: " + (error.stack || error.message),
    );
    process.exitCode = 1;
  });
}
