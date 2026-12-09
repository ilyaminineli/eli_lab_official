// Navigation is static HTML in the page response; this script only mounts
// the shared menu and fills missing metadata for the handful of legacy pages.
(function () {
  const scriptUrl = document.currentScript
    ? new URL(document.currentScript.src, window.location.href)
    : new URL("js/nav-menu.js", window.location.href);
  const imageHoverLabelsUrl = new URL("image-hover-labels.js", scriptUrl).href;
  const basePath = scriptUrl.pathname
    .replace(/\/js\/nav-menu\.js$/, "")
    .replace(/\/$/, "");
  const SITE_ORIGIN = "https://elilab.vercel.app";
  const siteUrl = (path) =>
    `${basePath}/${String(path || "").replace(/^\/+/, "")}`;
  window.eliLabPaths = Object.freeze({ basePath, url: siteUrl });

  const legacyMetadata = {
    "/html/projects/animation/get_hit_below.html": {
      title: "Get Hit Below — Animation Archive | eli_lab",
      description:
        "Get Hit Below, an animation archive entry by Ilya Minin (Eli), with its original production and visual records.",
    },
    "/html/projects/games/night_mafia.html": {
      title: "Night Mafia — Game Archive | eli_lab",
      description:
        "Night Mafia, a game archive entry preserved in the eli_lab portfolio of digital and multimedia projects.",
    },
    "/html/projects/games/elysium.html": {
      title: "Elysium — Game Archive | eli_lab",
      description:
        "Elysium, a game archive entry preserved in the eli_lab portfolio of digital and multimedia projects.",
    },
    "/html/projects/games/desolation_odissey.html": {
      title: "Desolation Odyssey — Game Archive | eli_lab",
      description:
        "Desolation Odyssey, a game archive entry preserved in the eli_lab portfolio of digital and multimedia projects.",
    },
  };

  function setMeta(selector, propertyName, value) {
    let node = document.head.querySelector(selector);
    if (!node) {
      node = document.createElement("meta");
      node.setAttribute(
        propertyName,
        selector.match(/["']([^"']+)["']/)?.[1] || "",
      );
      document.head.appendChild(node);
    }
    node.content = value;
  }

  function updateFallbackMetadata() {
    const pathname = window.location.pathname.replace(basePath, "") || "/";
    const route = legacyMetadata[pathname];
    if (route) {
      document.title = route.title;
      setMeta('meta[name="description"]', "name", route.description);
    }
    const canonicalPath =
      pathname === "/index.html" ? "/" : pathname.replace(/\/$/, "") || "/";
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = SITE_ORIGIN + canonicalPath;

    const title = document.title;
    const description =
      document.querySelector('meta[name="description"]')?.content || "";
    setMeta('meta[property="og:url"]', "property", canonical.href);
    setMeta('meta[property="og:type"]', "property", "website");
    setMeta('meta[property="og:site_name"]', "property", "eli_lab");
    setMeta('meta[property="og:title"]', "property", title);
    setMeta('meta[property="og:description"]', "property", description);
    setMeta('meta[name="twitter:card"]', "name", "summary");
    setMeta('meta[name="twitter:title"]', "name", title);
    setMeta('meta[name="twitter:description"]', "name", description);
  }

  function addSkipNavigation() {
    const content =
      document.querySelector("main") ||
      [...document.querySelectorAll(".container")].find(
        (node) => !node.closest("nav"),
      );
    if (!content) return;
    if (!content.id) content.id = "main-content";
    content.setAttribute("tabindex", "-1");
    if (!document.querySelector("main")) content.setAttribute("role", "main");
    if (!document.querySelector(".skip-link")) {
      const skip = document.createElement("a");
      skip.className = "skip-link";
      skip.tabIndex = 0;
      skip.href = `#${content.id}`;
      skip.textContent = "Skip to main content";
      skip.addEventListener("click", () => {
        content.focus({ preventScroll: true });
      });
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }

  function renderNavigation() {
    const navContainer = document.getElementById("main-nav");
    if (!navContainer) return;
    navContainer.setAttribute("aria-label", "Primary navigation");
    navContainer.innerHTML = `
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
                <li><a href="${siteUrl("html/projects/animation.html")}">Moving Image / Animation</a></li>
                <li><a href="${siteUrl("html/projects/audio.html")}">Sound / Music</a></li>
                <li><a href="${siteUrl("html/projects/artwork.html")}">Physical Practice</a></li>
                <li><a href="${siteUrl("html/projects/cgi.html")}">CGI / 3D</a></li>
                <li><a href="${siteUrl("html/projects/interactive.html")}">Interactive Systems</a></li>
                <li><a href="${siteUrl("html/projects/games.html")}">Games</a></li>
                <li><a href="${siteUrl("html/projects/collaborations.html")}">Collaborations</a></li>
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
            <li><a href="${siteUrl("html/workinprogress.html")}"><span>NXT</span></a></li>
          </ul>
        </div>
      </div>`;
    if (window.jQuery) {
      window
        .jQuery(navContainer)
        .on("shown.bs.dropdown", ".dropdown", function () {
          this.querySelector(".dropdown-toggle")?.setAttribute(
            "aria-expanded",
            "true",
          );
        })
        .on("hidden.bs.dropdown", ".dropdown", function () {
          this.querySelector(".dropdown-toggle")?.setAttribute(
            "aria-expanded",
            "false",
          );
        });
    }
    const currentPath = window.location.pathname
      .replace(/\/$/, "")
      .toLowerCase();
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

  document.addEventListener("DOMContentLoaded", () => {
    addSkipNavigation();
    renderNavigation();
    updateFallbackMetadata();
    import(imageHoverLabelsUrl)
      .then(({ enhanceImageHoverLabels }) => enhanceImageHoverLabels(document))
      .catch((error) =>
        console.error("Image hover labels could not initialize:", error),
      );
  });
})();
