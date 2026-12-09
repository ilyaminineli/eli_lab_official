# NXT — canonical page template and authoring checklist

The canonical NXT source is already tracked at templates/NXT_PAGE_TEMPLATE.html. This document is the copy-and-adapt checklist; detailed architecture and visual rules remain in docs/NXT_PAGE_SYSTEM.md.

## Authoring checklist

- [ ] Copy templates/NXT_PAGE_TEMPLATE.html; do not clone a random legacy page.
- [ ] Replace title, description, canonical URL, Open Graph/Twitter metadata and H1 with page-specific values.
- [ ] Replace RELATIVE_ROOT with the correct relative path depth from the new page's directory.
- [ ] Keep one nav#main-nav and one main#main-content.container[data-nxt-shell="v1"].
- [ ] Keep exactly one meaningful H1 inside main; secondary headings begin at H2.
- [ ] Keep breadcrumb hierarchy consistent with js/breadcrumb-map.js.
- [ ] Keep the shared CSS order and all three existing stylesheets.
- [ ] Load jQuery, Bootstrap, nav-menu.js, breadcrumb.js and breadcrumb-map.js once and in the documented order.
- [ ] Choose only the relevant NXT pattern: project detail, photo series, collaboration, performance or exhibition.
- [ ] Remove unused pattern snippets and all example/placeholder text before publication.
- [ ] Use verified work titles, dates, credits, media and contextual alt text only.
- [ ] Check every local link and media path from the destination page's actual directory depth.
- [ ] Preserve Bahnshift, monochrome styling and existing Bootstrap grid geometry.
- [ ] Run npm run build, npm test, npm run audit:site and npm run qa:browser.
- [ ] Review generated browser evidence before merging.

## Contract

A new page must satisfy docs/PAGE_SHELL_CONTRACT.md and docs/NXT_PAGE_SYSTEM.md. NXT template tests are the regression guard for the shared shell.

The template validates structure, not artistic truth. Titles, dates, medium, attribution, collaborators, publication state and historical context still require source review.
