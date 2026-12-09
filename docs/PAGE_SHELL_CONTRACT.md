# Page shell contract

This contract formalizes the current NXT v1 architecture. It is not a redesign or framework migration. Detailed compositional and visual rules remain in docs/NXT_PAGE_SYSTEM.md.

## Required page structure

- Valid HTML document with language, UTF-8 charset and responsive viewport.
- Exactly one page title, meta description and absolute canonical URL.
- One set of Open Graph/Twitter metadata with page-specific content and correct URL.
- Shared stylesheets, in this order: customized css/bootstrap.min.css, css/modern-business.css, font-awesome/css/font-awesome.min.css; page-specific styles follow only when justified and scoped.
- One shared nav#main-nav mount.
- One main#main-content.container[data-nxt-shell="v1"] containing the page header, breadcrumb mount, content pattern and footer.
- Exactly one non-empty H1 inside main; secondary headings begin at H2.
- Shared scripts loaded once and in order: jQuery, Bootstrap, nav-menu.js, breadcrumb.js, breadcrumb-map.js. Page modules follow these dependencies.
- Informative media has contextual alt text; empty alt is reserved for decorative media.
- No duplicate IDs or duplicated canonical/title/description metadata.

## Route and asset rules

- Calculate relative asset paths from the actual destination page path. Never leave RELATIVE_ROOT in a published page.
- Preserve existing routes. A route move requires a redirect or compatibility page.
- js/breadcrumb-map.js is authoritative for known breadcrumb parents; do not guess unknown destinations.
- URL-encode spaces and non-ASCII filenames where required by URL attributes, while preserving source filenames.
- Keep the public route/work manifest in data/public-works.mjs aligned with page publication/indexability.
- Keep noindex archive records accessible internally but excluded from sitemap output.

## Legacy exceptions

Use docs/page-shell-exceptions.json for narrowly scoped exceptions to this contract. Every entry must contain path, rule, reason, owner and reviewAfter. The homepage is the only current exception because it retains its distinct hero-carousel composition. Do not add wildcard exceptions to hide a class of regressions.

## Validation

- npm run build: generate and validate sitemap plus public route/source metadata.
- npm test: run the Node regression suite, including NXT and whole-page shell checks.
- npm run inventory:routes: strict, read-only inventory of all active routes, historical pages, NXT templates and reachable HTML/CSS/JavaScript dependencies. Every active non-work route must have a policy classification; every shell exception must match a live page. CI stores the JSON report as an artifact.
- npm run audit:site: supplementary metadata, duplicate-ID, local-reference and breadcrumb audit for active HTML pages. Historical pages and template files are classified separately.
- npm run qa:browser: run desktop/mobile browser and accessibility checks.
- Passing local source checks does not establish production deployment, physical-device behavior or full screen-reader conformance.
