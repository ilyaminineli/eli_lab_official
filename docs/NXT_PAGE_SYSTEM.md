# NXT page system

The website is a static, hand-maintained portfolio. NXT is its copy-and-adapt page convention. This document records the shared structure so new project pages, archive sections and photo collections remain compatible with the existing site.

## Non-negotiable visual rules

- Preserve the existing minimalist visual language.
- Use the local Bahnshift typeface from the existing font-face rule in css/modern-business.css.
- Keep the established monochrome / restrained palette. Do not introduce new decorative palettes, card treatments, gradients, display fonts or ornamental effects.
- Keep Bootstrap's existing container, row and column geometry unless a documented responsive or accessibility defect requires a correction.
- Prefer existing site classes and modern-business.css. If a page-specific rule is genuinely necessary, scope it under the page root class (for example .eli-page-about) and explain why it cannot be shared.
- Content structure can vary; the visual system and page shell should not.

## Shared page shell

Every active content page should follow the same structure:

1. One doctype and one html root with language.
2. One head with charset, viewport, unique title, description and the existing three stylesheet references: Bootstrap, modern-business.css, Font Awesome.
3. One shared navigation mount: nav#main-nav.
4. One semantic main landmark with a shared .container and a page-specific root class.
5. One visible, non-empty h1.page-header.
6. Breadcrumbs where the page is nested in the archive.
7. Page content using the established Bootstrap rows and columns.
8. One shared footer.
9. Scripts loaded once, in dependency order: jQuery, Bootstrap, then shared navigation / breadcrumb helpers, then optional page-specific scripts.

The current navigation implementation mounts the menu into #main-nav; do not copy a second navigation menu into page content.

## Page types

These are content patterns inside the same page shell, not separate visual systems.

### Work / project page

Use for one identifiable artwork, film, sound work, interactive work or collaboration. Typical order:

- title and year / status line
- short work-specific text
- primary image, video or audio item
- additional documentation and credits
- exhibition / screening / collaboration context when relevant

### Photo collection / series page

Use the same shell and Bootstrap layout. Each image is one repeated item with:

- source image path
- meaningful alt
- title or caption if the original archive names it
- year / medium only when recorded by the source

Do not make every image a separate project page unless it is independently identified as a work. A series may be a parent record with child images or titled studies.

### Performance / exhibition page

Keep the event record distinct from constituent artworks and documentation. Record date, venue, collaborators, artist role and linked works only where supported by a source.

### Directory page

Use the shared renderer for records and series cards. Do not hand-build a new card language for each section.

## Shared renderer contract

js/portfolio-core.js standardises the data and image primitives:

- resolvePortfolioContainer(target) accepts an element ID or DOM element.
- normalizePortfolioItem(record) resolves legacy/current fields into title, link, image, alt, description, year and medium.
- createPortfolioImageLink(item) creates the standard lazy-loaded image link.
- createPortfolioText(tag, text, className) creates text safely through textContent.

The renderer modules retain their page-specific composition:

- projects_3.js — shared Bootstrap card/grid renderer (2, 3 or 4 columns).
- projects_4.js — backwards-compatible four-column adapter.
- projects_text.js — backwards-compatible two-column captioned adapter.
- artPracticeGallery.js — existing horizontal artwork rows.
- animaContent.js — existing wide animation/video-art rows.
- my-carousel.js — image carousel for pages that genuinely need a carousel.
- videoGallery.js — embedded video groups; not an artwork-image renderer.

These modules may differ in composition, but should not reimplement record-field normalisation, image attributes or link creation.

## Carousel and ntitle rules

The homepage and text-effects header use a specific title-over-background composition:

header.carousel > .carousel-inner > .item > .fill + .carousel-caption > .ncontainer > .ntitle

- .fill is the background layer.
- .carousel-caption is a sibling of .fill, not nested inside it.
- .ntitle belongs inside .carousel-caption and .ncontainer.
- Do not reuse .carousel-caption for ordinary photo captions.
- Keep carousel initialisation separate from image-carousel generation; do not load the same carousel initializer twice.

js/textEffectsHeader.js now emits the same hierarchy for each slide.

## Asset and URL rules

- Use forward slashes in every HTML, CSS, JavaScript and manifest path.
- URL-encode spaces and non-ASCII filename characters where required by URL attributes.
- Resolve relative paths from the actual HTML file depth. Do not copy a sibling page's relative path without checking the depth.
- Every meaningful image needs descriptive alt text. Empty alt is appropriate only for a genuinely decorative image.
- Keep source filenames and archive originals unchanged; use the page/manifest layer to select display assets.

## Copy-and-paste checklist

Before publishing a new page:

- [ ] Replace every title, description, canonical URL, H1 and breadcrumb placeholder.
- [ ] Keep one html, one head, one body, one main, one H1 and one footer.
- [ ] Confirm the three shared stylesheet paths resolve.
- [ ] Confirm Bahnshift is inherited from the shared stylesheet.
- [ ] Use the current Bootstrap row/column patterns.
- [ ] Use forward-slash, valid image paths and meaningful alt text.
- [ ] Load jQuery and Bootstrap once; load only the page scripts actually needed.
- [ ] Do not nest a second body inside the page.
- [ ] Do not leave an empty H1, duplicate footer, empty caption shell or placeholder work text.
- [ ] Run npm run build, npm test and npm run qa:browser.

## Scope boundary

This is a structural contract. It does not verify the artistic meaning, title, date, attribution, medium or publication status of a work. Those remain subject to the separate artistic-content verification process with the artist.
