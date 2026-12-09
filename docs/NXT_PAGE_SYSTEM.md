# NXT page system

NXT is the copy-and-adapt HTML convention for this static portfolio. **templates/NXT_PAGE_TEMPLATE.html is the canonical source.** New pages should be copied from that file rather than assembled from an older page. This is a structural system, not a visual redesign.

## Visual constraints

- Preserve the existing minimal visual language and local Bahnshift typeface inherited from css/modern-business.css.
- Keep the established monochrome / restrained palette. Do not introduce new colours, decorative card systems, gradients, display fonts or ornamental effects.
- Preserve Bootstrap's existing container, row and column geometry.
- Prefer shared classes and modern-business.css. Page-specific CSS must be scoped under its page root and justified by a real need.
- Do not add a second frontend framework or duplicate site navigation.

## Canonical shell — version 1

The source of truth is templates/NXT_PAGE_TEMPLATE.html. Every new active content page must have exactly:

1. One doctype, html, head and body.
2. One title, description and canonical URL, all replaced with page-specific values.
3. The three existing stylesheets: css/bootstrap.min.css, css/modern-business.css and font-awesome/css/font-awesome.min.css.
4. One nav#main-nav mount.
5. One main#main-content with class .container and data-nxt-shell="v1".
6. One non-empty h1.page-header. Secondary headings begin at h2.
7. One shared footer.
8. Shared scripts loaded once in this order: jQuery, Bootstrap, nav-menu.js, breadcrumb.js, breadcrumb-map.js. Page modules follow these shared dependencies.
9. Relative asset paths calculated from the destination HTML file's actual directory depth. Replace RELATIVE_ROOT; never leave it in a published page.

The NXT template intentionally uses placeholders. Replace or remove each one; do not publish instructions, example descriptions or generic filler as artistic content. The page shell is shared, while the pattern section is chosen according to the actual record type.

## Page patterns

These are compositional patterns within the same shell, not separate visual systems. The canonical template contains copyable optional snippets marked with NXT PATTERN comments.

### Project detail

Use one page for an identifiable work. Keep work title, format/type, year/status, media and explanatory text separate. Do not infer dates, medium, status or credits. Preserve original embedded media and links where valid.

Root class: .eli-page-work
Pattern hook: [data-nxt-pattern="project-detail"]

### Photo series

Treat a series as one parent record with repeated image figures. Keep each image's source path and meaningful alt text; add captions only where the source archive names them. Use the existing Bootstrap thumbnail/figure arrangement.

Root class: .eli-page-photo-series
Pattern hook: [data-nxt-pattern="photo-series"]
Existing renderer: js/artPracticeGallery.js — renderPhotoCollection(target, photos, options).

### Collaboration profile

Use a work/project structure for the collaboration itself, then add a separate credits column or section. A name is not a role: do not infer authorship, contribution or relationship from a filename or a directory listing.

Root class: .eli-page-collaboration
Pattern hook: [data-nxt-pattern="collaboration"]
Existing list helper: js/collaborators.js — createCollaboratorsList(records, target).

### Performance record

Keep the event record distinct from works presented during it. Record date, venue, participants and roles only when documented. Use time[datetime] for a machine-readable date when the date is known.

Root class: .eli-page-performance
Pattern hook: [data-nxt-pattern="performance"]

### Exhibition record

Keep the exhibition record distinct from its constituent works and media. Link a separate work record only when its identity is known; avoid treating every exhibited image as an independent artwork.

Root class: .eli-page-exhibition
Pattern hook: [data-nxt-pattern="exhibition"]

## Shared renderers and adapters

- js/portfolio-core.js normalises current manifest fields and historical aliases, and centralises safe text, image and optional-link creation.
- A record without a verified route renders as plain text or an unlinked image. Renderers must not manufacture href="#" placeholders.
- js/projects_3.js is the shared Bootstrap project/directory grid renderer.
- js/projects_4.js is a backwards-compatible four-column adapter.
- js/projects_text.js is a backwards-compatible text-caption adapter.
- js/artPracticeGallery.js provides the existing art rows and photo-collection renderer; both use portfolio-core.js for record normalization and DOM creation.
- js/animaContent.js provides the established animation/video-art rows through the shared portfolio-core primitives.
- js/collaborators.js renders collaborator and role lists using safe text nodes and the shared container/text helpers.
- js/event-records.js is the shared event-record DOM renderer. js/exhibitions.js and js/liveEvents.js remain backwards-compatible adapters for the archive-card and live-event-list layouts.
- js/my-carousel.js is only for pages that genuinely need an image carousel. It must not be loaded twice or included by pages that do not call createCarousel().
- js/videoGallery.js is for embedded video groups, not artwork-image collections; it uses the shared container/text helpers while preserving the existing section/grid/iframe composition.

Shared renderers create their DOM from text values; they should not inject untrusted record descriptions through innerHTML. Preserve page-specific layout using the existing Bootstrap columns. Keep legacy entry points callable while their internals move behind portfolio-core.js. The separate js/my-carousel.js helper remains a page-level carousel utility, not a record renderer.

## PSD-calibrated bilingual image hover replacement

The shared hover component replaces the thumbnail visually while active; it is not a semi-transparent caption overlay.

- `js/image-hover-labels.js` enhances existing `.img-hover` images and NXT image/archive figures, initialized from the shared `js/nav-menu.js` entry point.
- The source image remains in the DOM for its native dimensions, loading behavior and alt text, but becomes fully transparent while the replacement card is active.
- The replacement reproduces the 700×450 PSD composition as one centered canvas: white surface, inset black frame, small Japanese title, large English title, large Japanese title, small English title, and a right-hand vertical stamp. The canvas coordinates, line boxes, type sizes, border and stamp all scale uniformly from the rendered image dimensions. The same record title is repeated in the four typography positions; category text does not replace the work title.
- All four title strings are data-driven from the image's record/page context. Explicit `titleJa` / `data-hover-title-ja` values take precedence, then known Japanese title mappings, native Japanese titles and Japanese category fallbacks.
- The base typography and positions use the supplied PSD measurements. A `ResizeObserver` scales them uniformly from the rendered image box using the 700×450 reference, with width and height constraints so short/wide placeholders do not clip.
- The five calibration canvases are 600×300, 700×450, 750×450, 750×500 and 900×300. The 700×450 canvas is the 1× reference.
- The vertical stamp includes the エリ signature and a live Japanese-era date in `Asia/Tokyo` (JST). This date is a label-generation timestamp, not the artwork's creation date.
- Preserve Bootstrap image geometry, existing image links and alt text, and support pointer hover, keyboard focus, touch activation and reduced-motion preferences.
- Use MS UI Gothic for the four label text positions and Meiryo UI for Japanese title names and Japanese stamp lettering. English names without a curated Japanese title use katakana approximation rather than being replaced by a generic category. Keep system fonts local (do not redistribute Windows font files); use Yu Gothic UI / Yu Gothic / Noto Sans JP fallbacks on other platforms. Center each title line horizontally and vertically inside its PSD-defined text box.
- The stamp signature uses the established エリラボ alias.


## Carousel and ntitle contract

The homepage and text-effects header use:

header.carousel > .carousel-inner > .item > .fill + .carousel-caption > .ncontainer > .ntitle

.fill is the background layer. .carousel-caption is a sibling of .fill; .ntitle belongs inside .carousel-caption and .ncontainer. Do not reuse .carousel-caption for ordinary photo captions. Keep the header carousel and image carousel separate.

## Asset rules

- Use forward slashes in all HTML, CSS, JavaScript and manifest paths.
- URL-encode spaces and non-ASCII filenames where required by URL attributes.
- Check all local references from the actual page path.
- Every meaningful image needs descriptive alt text. Use empty alt only for genuinely decorative images.
- Keep source filenames and archive originals unchanged; choose display assets at the page/manifest layer.

## Before publishing

- [ ] Copy templates/NXT_PAGE_TEMPLATE.html.
- [ ] Replace title, description, canonical URL, H1, breadcrumb and RELATIVE_ROOT.
- [ ] Keep one html/head/body/nav/main/H1/footer.
- [ ] Choose one matching NXT pattern and remove unused pattern snippets.
- [ ] Confirm stylesheet and script paths resolve.
- [ ] Preserve Bahnshift and current Bootstrap grid geometry.
- [ ] Use valid image paths and meaningful alt text.
- [ ] Load each dependency once and in order.
- [ ] Remove all placeholder text and empty structural shells.
- [ ] Run npm run build, npm test and npm run qa:browser.

## Content-proof boundary

The NXT system does not validate artistic meaning or verify a work's title, date, attribution, medium, collaborators or publication status. Those remain subject to source review and confirmation with the artist. Structural normalization must not silently rewrite that content.
