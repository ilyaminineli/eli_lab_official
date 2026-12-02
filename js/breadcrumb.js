document.addEventListener("DOMContentLoaded", () => {
  const pageContainer = document.querySelector(".container .row .col-lg-12");
  if (!pageContainer) return;

  const routes = window.breadcrumbMap || {};
  const basePath = window.eliLabPaths?.basePath || "";
  let pathname = decodeURIComponent(window.location.pathname);

  if (basePath && pathname.startsWith(basePath)) {
    pathname = pathname.slice(basePath.length);
  }
  pathname = pathname.replace(/\/$/, "");

  if (!pathname.startsWith("/html/")) return;

  const routePath = pathname.slice("/html/".length).replace(/\.html$/i, "");
  const segments = routePath.split("/").filter(Boolean);
  if (!segments.length) return;

  const prettify = (value) =>
    value
      .replace(/\.html$/i, "")
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const siteUrl =
    window.eliLabPaths?.url ||
    ((path) => `/${String(path).replace(/^\/+/, "")}`);
  const crumbs = [{ name: "Home", href: siteUrl("index.html") }];

  // Only add recognised archive/category parents. This avoids generating
  // guessed relative links for structural folders that have no landing page.
  for (let i = 1; i < segments.length; i += 1) {
    const key = segments.slice(0, i).join("/");
    const route = routes[key];
    if (route) crumbs.push({ name: route.label, href: siteUrl(route.href) });
  }

  const currentRoute = routes[routePath];
  const activeName =
    currentRoute?.label || prettify(segments[segments.length - 1]);

  const heading = pageContainer.querySelector("h1.page-header");
  if (heading && !heading.textContent.trim()) heading.textContent = activeName;

  const list = pageContainer.querySelector("ol.breadcrumb");
  if (!list) return;
  list.innerHTML = "";

  crumbs.forEach(({ name, href }) => {
    const item = document.createElement("li");
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = name;
    item.appendChild(anchor);
    list.appendChild(item);
  });

  const activeItem = document.createElement("li");
  activeItem.className = "active";
  activeItem.textContent = activeName;
  list.appendChild(activeItem);
});
