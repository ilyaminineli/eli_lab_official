import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  SITE_ORIGIN,
  PUBLIC_DIRECTORY_ROUTES,
  PUBLIC_WORKS,
  getSitemapRoutes,
} from "../data/public-works.mjs";

export function validateManifest({ origin = SITE_ORIGIN } = {}) {
  const parsed = new URL(origin);
  if (
    parsed.protocol !== "https:" ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error(
      "SITE_ORIGIN must be an HTTPS origin without a path: " + origin,
    );
  }
  const ids = new Set();
  const routes = new Set();
  for (const work of PUBLIC_WORKS) {
    if (!work || typeof work !== "object")
      throw new Error("Manifest contains a non-object work record");
    for (const key of [
      "id",
      "title",
      "route",
      "category",
      "language",
      "publicationStatus",
    ]) {
      if (typeof work[key] !== "string" || !work[key].trim())
        throw new Error("Work record is missing " + key);
    }
    if (ids.has(work.id)) throw new Error("Duplicate work id: " + work.id);
    if (routes.has(work.route))
      throw new Error("Duplicate work route: " + work.route);
    ids.add(work.id);
    routes.add(work.route);
    if (
      !work.route.startsWith("/") ||
      work.route.includes("?") ||
      work.route.includes("#") ||
      work.route.includes("\\")
    ) {
      throw new Error("Work route must be root-relative: " + work.route);
    }
    if (new URL(work.route, parsed).origin !== parsed.origin)
      throw new Error("Work route escapes site origin: " + work.route);
    if (typeof work.public !== "boolean" || typeof work.indexable !== "boolean")
      throw new Error(
        "Work must declare public and indexable booleans: " + work.id,
      );
    if (
      work.indexable &&
      (!work.public || work.publicationStatus !== "published")
    )
      throw new Error("Indexable work is not public and published: " + work.id);
    if (
      work.thumbnail &&
      (!work.thumbnail.startsWith("/") || work.thumbnail.includes(".."))
    )
      throw new Error("Thumbnail must be root-relative: " + work.id);
  }
  const directoryRoutes = new Set();
  for (const item of PUBLIC_DIRECTORY_ROUTES) {
    if (!item || typeof item.route !== "string" || !item.route.startsWith("/"))
      throw new Error("Invalid directory route");
    if (directoryRoutes.has(item.route))
      throw new Error("Duplicate directory route: " + item.route);
    if (routes.has(item.route))
      throw new Error("Directory route shadows a work route: " + item.route);
    directoryRoutes.add(item.route);
    routes.add(item.route);
  }
  const sitemapRoutes = getSitemapRoutes();
  if (new Set(sitemapRoutes).size !== sitemapRoutes.length)
    throw new Error("Sitemap route set contains duplicates");
  return { origin: parsed.origin, routes: sitemapRoutes };
}

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildSitemapXml({ origin = SITE_ORIGIN } = {}) {
  const checked = validateManifest({ origin });
  const routes = [...checked.routes].sort();
  const entries = routes.map(
    (route) =>
      "  <url><loc>" +
      xmlEscape(new URL(route, checked.origin).href) +
      "</loc></url>",
  );
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join("\n") +
    "\n</urlset>\n"
  );
}

export async function generateSitemap({
  outputPath = resolve(process.env.SITE_ROOT || ".", "sitemap.xml"),
  origin = process.env.SITE_ORIGIN || SITE_ORIGIN,
} = {}) {
  const xml = buildSitemapXml({ origin });
  await writeFile(outputPath, xml, "utf8");
  return {
    outputPath,
    routeCount: (xml.match(/<url>/g) || []).length,
    origin: new URL(origin).origin,
  };
}

if (
  process.argv[1] &&
  import.meta.url === new URL(process.argv[1], "file:").href
) {
  try {
    const result = await generateSitemap();
    process.stdout.write(
      "Generated " +
        result.routeCount +
        " sitemap URLs at " +
        result.outputPath +
        "\n",
    );
  } catch (error) {
    console.error("Sitemap generation failed: " + error.message);
    process.exitCode = 1;
  }
}
