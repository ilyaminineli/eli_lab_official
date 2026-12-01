(function () {
  // Resolve the site root from this script's own URL. This works both at the
  // domain root (Vercel) and when the site is served from a subdirectory.
  const scriptUrl = document.currentScript
    ? new URL(document.currentScript.src, window.location.href)
    : new URL("js/nav-menu.js", window.location.href);
  const basePath = scriptUrl.pathname.replace(/\/js\/nav-menu\.js$/, "").replace(/\/$/, "");
  const SITE_ORIGIN = "https://elilab.vercel.app";

  const siteUrl = (path) => {
    const cleanPath = String(path || "").replace(/^\/+/, "");
    return `${basePath}/${cleanPath}` || "/";
  };

  window.eliLabPaths = Object.freeze({ basePath, url: siteUrl });

  function setMeta(selector, attribute, value) {
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement("meta");
      document.head.appendChild(element);
    }
    element.setAttribute(attribute, value);
  }

  function updatePageMetadata() {
    const pathname = window.location.pathname.replace(/\/$/, "");
    const isHome = pathname === basePath || pathname.endsWith("/index.html");
    const heading = document.querySelector(
      "main h1, h1.page-header, body > .container h1"
    );
    const headingText = heading?.textContent?.trim() || "";
    const existingTitle = document.title.trim();
    const genericTitle = !existingTitle || /^eli_lab$/i.test(existingTitle);

    const fileName = pathname.split("/").pop() || "index";
    const pathTitle = fileName
      .replace(/\.html$/i, "")
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

    const pageTitle = isHome
      ? "Ilya Minin (Eli) — Digital and Multimedia Artist | eli_lab"
      : `${headingText || pathTitle} — Ilya Minin (Eli) | eli_lab`;

    if (isHome || genericTitle) document.title = pageTitle;

    const descriptionElement = document.head.querySelector('meta[name="description"]');
    const currentDescription = descriptionElement?.content?.trim() || "";
    const genericDescription = !currentDescription || /^eli_lab$/i.test(currentDescription);

    if (genericDescription) {
      const contentRoot =
        document.querySelector("main") ||
        document.querySelector("body > .container") ||
        document.body;
      const candidate = [...contentRoot.querySelectorAll("p")]
        .map((paragraph) => paragraph.textContent.replace(/\s+/g, " ").trim())
        .find((text) => text.length >= 55 && !/lorem ipsum/i.test(text));

      const fallback = isHome
        ? "The portfolio and archive of Ilya Minin (Eli): digital and multimedia art, animation, CGI, sound, interactive media, games and collaborations."
        : `${headingText || pathTitle} from the eli_lab archive of digital and multimedia art by Ilya Minin (Eli).`;
      const description = (candidate || fallback).replace(/\s+/g, " ").slice(0, 158).replace(/[\s,;:-]+$/, "");
      setMeta('meta[name="description"]', "name", "description");
      document.head.querySelector('meta[name="description"]').content = description;
    }

    const finalTitle = document.title;
    const finalDescription =
      document.head.querySelector('meta[name="description"]')?.content || "";

    // Canonical URLs always target the production hostname, including from
    // Vercel previews, and ignore query strings and hash fragments.
    let canonicalPath = window.location.pathname;
    if (basePath && canonicalPath.startsWith(basePath)) {
      canonicalPath = canonicalPath.slice(basePath.length) || "/";
    }
    if (canonicalPath === "/index.html" || canonicalPath.endsWith("/index.html")) {
      canonicalPath = canonicalPath.replace(/index\.html$/i, "");
    }
    if (!canonicalPath.startsWith("/")) canonicalPath = `/${canonicalPath}`;
    if (canonicalPath !== "/") canonicalPath = canonicalPath.replace(/\/+$/, "");
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;
    setMeta('meta[property="og:url"]', "property", "og:url");
    document.head.querySelector('meta[property="og:url"]').content = canonicalUrl;
    setMeta('meta[property="og:title"]', "property", "og:title");
    document.head.querySelector('meta[property="og:title"]').content = finalTitle;
    setMeta('meta[property="og:description"]', "property", "og:description");
    document.head.querySelector('meta[property="og:description"]').content = finalDescription;
    setMeta('meta[property="og:type"]', "property", "og:type");
    document.head.querySelector('meta[property="og:type"]').content = "website";
    setMeta('meta[property="og:site_name"]', "property", "og:site_name");
    document.head.querySelector('meta[property="og:site_name"]').content = "eli_lab";
    setMeta('meta[name="twitter:card"]', "name", "twitter:card");
    document.head.querySelector('meta[name="twitter:card"]').content = "summary";
    setMeta('meta[name="twitter:title"]', "name", "twitter:title");
    document.head.querySelector('meta[name="twitter:title"]').content = finalTitle;
    setMeta('meta[name="twitter:description"]', "name", "twitter:description");
    document.head.querySelector('meta[name="twitter:description"]').content = finalDescription;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const navHTML = `
      <div class="container">
        <div class="navbar-header">
          <button type="button" class="navbar-toggle" data-toggle="collapse"
            data-target="#bs-example-navbar-collapse-1" aria-controls="bs-example-navbar-collapse-1"
            aria-expanded="false" aria-label="Toggle navigation">
            <span class="sr-only">Toggle navigation</span>
            <span class="icon-bar"></span><span class="icon-bar"></span><span class="icon-bar"></span>
          </button>
          <a class="navbar-brand" href="${siteUrl("index.html")}">Eli</a>
        </div>
        <div class="collapse navbar-collapse" id="bs-example-navbar-collapse-1">
          <ul class="nav navbar-nav navbar-right">
            <li><a href="${siteUrl("html/nav/about.html")}">About</a></li>
            <li><a href="${siteUrl("html/nav/contact.html")}">Contact</a></li>
            <li class="dropdown">
              <a href="#" class="dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">Projects <b class="caret"></b></a>
              <ul class="dropdown-menu">
                <li><a href="${siteUrl("html/projects/animation.html")}">Animation</a></li>
                <li><a href="${siteUrl("html/projects/interactive.html")}">Interactive Art</a></li>
                <li><a href="${siteUrl("html/projects/audio.html")}">Audio</a></li>
                <li><a href="${siteUrl("html/projects/collaborations.html")}">Collaborations</a></li>
                <li><a href="${siteUrl("html/projects/games.html")}">Games</a></li>
                <li><a href="${siteUrl("html/projects/all.html")}">All Projects</a></li>
              </ul>
            </li>
            <li class="dropdown">
              <a href="#" class="dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">Extra <b class="caret"></b></a>
              <ul class="dropdown-menu">
                <li><a href="${siteUrl("html/extra/live_events.html")}">Live Events</a></li>
                <li><a href="${siteUrl("html/extra/exhibitions.html")}">Exhibitions</a></li>
                <li><a href="${siteUrl("html/extra/performances.html")}">Performances</a></li>
                <li><a href="${siteUrl("html/extra/art_practice.html")}">Art Practice</a></li>
                <li><a href="${siteUrl("html/extra/brief_history.html")}">Brief History</a></li>
                <li><a href="${siteUrl("html/extra/videoart.html")}">Video Art</a></li>
              </ul>
            </li>
            <li><a href="${siteUrl("html/workinprogress.html")}"><span style="color: #656466;">NXT</span></a></li>
          </ul>
        </div>
      </div>
    `;

    const navContainer = document.getElementById("main-nav");
    if (navContainer) {
      navContainer.innerHTML = navHTML;

      const currentPath = window.location.pathname.replace(/\/$/, "").toLowerCase();
      navContainer.querySelectorAll("a[href]").forEach((link) => {
        const href = link.getAttribute("href").trim();
        if (!href || href === "#") return;

        const targetPath = new URL(link.href, window.location.href).pathname
          .replace(/\/$/, "")
          .toLowerCase();

        if (targetPath === currentPath) {
          const item = link.closest("li");
          item?.classList.add("active");
          item?.closest(".dropdown")?.classList.add("active");
        }
      });
    }

    updatePageMetadata();
  });
})();
