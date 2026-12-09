# eli_lab_official — architecture and content-system milestones

Working branch: dev. This roadmap extends the systems already present on that branch. It supplements ARCHIVE_INVENTORY.md, docs/NXT_PAGE_SYSTEM.md, docs/SEO_PHASE2_IMPLEMENTATION.md, docs/ARTISTIC_CONTENT_INVENTORY.md and docs/BIOGRAPHY_SOURCE_RECONCILIATION.md; it does not replace them or authorize a framework migration.

## Non-negotiable constraints

- Preserve the static HTML hosting model and Vercel deployment.
- Preserve customized Bootstrap-derived CSS, Bahnshift typography, restrained visual language and established grid geometry.
- Keep public URLs and relative asset paths stable unless an explicit redirect or compatibility page is provided.
- Build on existing NXT, public-work manifest, shared renderer, validation, sitemap and browser-QA systems. Do not create competing parallel systems.
- Keep compatibility exports while renderer migration is in progress.
- Do not infer artwork titles, dates, medium, credits, media identity or project relationships from filenames alone.
- Distinguish a work from its image cluster, export variants, supporting design assets and documentation.
- Keep historical ELIAS ADAMS references as archival provenance where relevant.
- The artist remains the final authority on ambiguous artistic content and historical attribution.

## Existing foundation on dev

- templates/NXT_PAGE_TEMPLATE.html — canonical versioned page-shell template.
- docs/NXT_PAGE_SYSTEM.md — NXT patterns, rendering rules, asset rules and authoring checklist.
- data/public-works.mjs — public directory/work manifest, publication flags, indexability and sitemap route source.
- js/portfolio-core.js — shared record normalization and safe DOM primitives.
- Shared renderers: projects_3.js, animaContent.js, artPracticeGallery.js, collaborators.js, event-records.js and videoGallery.js use portfolio-core.js. projects_4.js, projects_text.js, exhibitions.js and liveEvents.js remain compatibility adapters.
- scripts/generate-sitemap.mjs — manifest validation and sitemap generation.
- scripts/validate-site.mjs — canonical, metadata, public-route, local-reference, sitemap and robots validation.
- scripts/route-dependency-inventory.mjs — strict, read-only route and reachable-dependency inventory across active, historical and template HTML, with a separate non-work route policy.
- scripts/artistic-content-audit.mjs — per-work page/thumbnail/image evidence report for the public work manifest; reports placeholder/shared previews without making identity claims.
- scripts/browser-qa.mjs — desktop/mobile browser and accessibility checks.
- Regression tests for the NXT template, page shells, event records, animation/video/collaborator renderers, portfolio core, route inventory, sitemap and validator.
- .github/workflows/phase2-validation.yml — Node 22 validation, tests and Playwright/axe browser QA on dev pushes and pull requests.

The supplementary scripts/site-audit.mjs and tests/site-contract.test.mjs transferred from main are additional whole-site checks. They do not replace the existing validator or test suite.

## M01 — Page-shell and dependency normalization

Status: active page shells are normalized to NXT v1 except the documented homepage exception; non-work routes and reachable dependencies have explicit policy coverage.

Existing coverage:

- NXT v1 defines one nav#main-nav, one main#main-content.container[data-nxt-shell="v1"], one H1, shared footer and ordered shared dependencies.
- tests/page-shells.test.mjs checks active HTML page shells, script order, local script/module references and div balance.
- scripts/validate-site.mjs validates public-route metadata and local references.
- scripts/site-audit.mjs adds active-page checks for duplicate IDs, title/description/canonical duplication, local references and breadcrumb destinations.
- scripts/route-dependency-inventory.mjs inventories active routes, separates old_pages and templates, compares routes with the manifest, and resolves HTML, CSS, JavaScript and manifest media-path references. CI uploads its JSON report.

Remaining:

- Review the route/dependency artifact after each route or asset change; CI now fails unclassified active routes, stale policy entries, unresolved reachable dependencies and metadata gaps.
- Keep index.html as the sole narrowly scoped shell exception; review it by its recorded date.
- Normalize only confirmed shell/dependency inconsistencies; retain valid legacy entry points and page-specific layout.

Acceptance:

- Every active route passes NXT shell requirements or has a narrow documented exception.
- Historical pages are classified and are not mistaken for active routes.
- New broken references and duplicate IDs/metadata fail checks.
- Validators report the exact file and reference and never rewrite content automatically.

## M02 — Shared content model and renderer consolidation

Status: shared image/text/link/container primitives cover the project grid, animation rows, art-practice/photo collections, collaborator lists, event records and grouped video galleries. Legacy carousel controls now use DOM-created icon nodes rather than HTML strings, with dedicated DOM regression coverage; compatibility adapters remain intentionally thin while page-family call sites are retired.

Current foundation:

- data/public-works.mjs contains structured directory and work records, publication state, indexability, thumbnails and editorial descriptions.
- js/portfolio-core.js normalizes manifest fields and historical aliases, creates safe DOM nodes, and leaves missing routes absent instead of creating href="#".
- projects_3.js, animaContent.js, artPracticeGallery.js, event-records.js, collaborators.js and videoGallery.js now use the shared core. projects_4.js, projects_text.js, exhibitions.js and liveEvents.js remain compatibility adapters.

Target record contract, extending the existing manifest incrementally:

- id: stable record key.
- title, description and category.
- route: canonical local page route.
- media: verified image/audio/video sources, alt text and optional poster.
- date/dateLabel: only when verified.
- medium, format and status: factual and explicit.
- public, indexable, showInDirectory and featured: separate publication/display decisions.
- collaborators: structured names and roles only when documented.
- provenance/editorialNotes: internal verification context, not automatically rendered.

Target render patterns:

- project/directory card grid;
- feature or editorial project list;
- project detail;
- photo series/media gallery;
- collaborator credits;
- exhibition, performance and live-event records;
- biography/timeline and prose sections.

Migration:

- Consolidate image, text and link creation behind portfolio-core.js.
- Keep current Bootstrap row/column composition.
- Migrate one page family at a time; do not change unrelated content in the same pass.
- Keep legacy exported functions as thin adapters until all call sites are migrated.
- Avoid unsafe innerHTML for record-derived text.
- Missing metadata must be omitted or explicitly labelled; never invent filler.

Acceptance:

- Migrated renderers share validation, accessible markup and media handling.
- Existing routes, visual layout and record content remain stable.
- No empty anchors, duplicate IDs or nested interactive controls.
- Unit tests cover optional fields, legacy aliases and incomplete records.

## M03 — NXT template as the canonical source

Status: the canonical v1 template is tracked and drift tests now protect its five pattern snippets, single active shell, dependency order, placeholder removal, social/SEO metadata uniqueness and root/category/nested path expansion.

Canonical source: templates/NXT_PAGE_TEMPLATE.html.

The NXT system defines project detail, photo series, collaboration, performance and exhibition patterns. tests/nxt-template.test.mjs protects the versioned shell and pattern snippets.

Remaining:

- Keep docs/NXT_PAGE_SYSTEM.md, docs/PAGE_SHELL_CONTRACT.md and template tests synchronized.
- Template tests cover optional-pattern comment boundaries, placeholder replacement, metadata uniqueness and root/category/nested-detail path depth.
- Keep the template copy checklist short and usable.
- Ensure future pages are copied from NXT rather than arbitrary legacy pages.

Acceptance:

- A copied page passes npm run build, npm test and npm run qa:browser.
- No RELATIVE_ROOT, generic example content or duplicate pattern snippets remain in published pages.
- All paths resolve at root, category and nested-detail depths.

## M04 — Route, asset and metadata integrity

Status: 60 work/directory routes remain in the public manifest; 16 non-work routes are separately classified, noindexed and excluded from sitemap output.

Existing coverage:

- data/public-works.mjs is the source of public directory and work routes.
- scripts/generate-sitemap.mjs validates the manifest and generates XML.
- scripts/validate-site.mjs checks canonical URLs, metadata, indexability, robots, sitemap coverage and referenced local assets.
- scripts/site-audit.mjs adds a broader active-HTML pass; scripts/route-dependency-inventory.mjs also scans non-manifest active routes and CSS/JS dependencies.

Remaining:

- Keep data/route-classifications.json synchronized when a non-work route is added, retired or promoted into the work manifest.
- Resolve missing reachable local dependencies and document generated/dynamic references instead of excluding whole directories.
- Audit case-sensitive paths and filenames containing spaces/non-ASCII characters.
- Keep noindex archival records discoverable internally but out of sitemap output.

Acceptance:

- Sitemap routes exactly match intended published/indexable records.
- Public routes have one canonical URL, correct robots policy and valid metadata.
- All local assets resolve or are explicitly documented as external/dynamic.
- No archive record is deleted merely because metadata is incomplete.

## M05 — Verified artistic content inventory

Status: all 41 manifest work pages and all 38 declared thumbnail files are present, with zero broken image references and zero empty alt attributes. Three page-backed preview assignments were corrected: Autoportrait now uses its own digital portrait; Tanerlach uses its historical page-selected preview; Lab Announcement 3 uses the cover linked beside its release title in the archive. Four generic WIP previews remain for Bogorodskoe, 山は覚えている, しあわせがこわい and Someone's voice. The remaining three shared-thumbnail groups are documented as two page-related associations plus one unresolved WIP group. Latest full CI on commit `b140acc19f409d3bfd262a88b8c92181800f28cb`: run [48327341744](https://github.com/ilyaminineli/eli_lab_official/actions/runs/48327341744), 49/49 tests passed and browser QA reported zero findings across 120 checks. See docs/ARTISTIC_CONTENT_INVENTORY.md and the CI `artistic-content-audit.json` artifact.

Priority clusters:

- Animation: EWP, Daly Syndrome, Get Hit Below, Bogorodskoe, The Last Day of Kasane Teto, Triple Baka, 山は覚えている and the Tetopocalypsis image cluster.
- CGI/3D: 3D Essentials (2020–2021), semi-spatial_apartment, Bloody, CG Teto, graphics, Bonza, motion-design, online-shop and other design material.
- Physical/art practice: No Skin, Jewish gift, painting, mixed technique, single photos, photoseries and Serial Experiments Lens.
- CG For Site: separate portfolio work from site-design assets, album covers, event graphics, logo explorations and interface material.
- Audio/music: verify release identity, dates, formats, embeds, credits and voicebank attribution.
- Collaborations, exhibitions, performances and live events: reconcile page content, source text and image evidence.

Editorial rules:

- One project may have many images; one image cluster does not automatically equal one project.
- Do not make every export variant into its own record.
- Do not infer authorship or participant roles from file paths.
- Preserve historical titles and spellings as archival provenance when appropriate.
- Track confidence and source evidence for disputed or incomplete records.
- Promote records to indexable/public status only when identity, content and page are defensible.

Acceptance:

- Every public directory card points to a verified page or clearly labelled archive record.
- The manifest distinguishes public visibility, indexability, featured state and directory inclusion.
- Every manifest record has a present local page and every declared local preview exists; preview identity, empty-alt descriptions and all factual metadata remain subject to source proof.
- Unresolved questions are listed for editorial proof, not guessed.

## M06 — Biography, practice and documentation architecture

Status: first source-reconciliation register created; factual confirmation and taxonomy remain. See docs/BIOGRAPHY_SOURCE_RECONCILIATION.md.

Target structure:

- About/current practice;
- artist statement;
- biography;
- timeline;
- education and professional history;
- exhibitions;
- performances;
- lectures and talks;
- collaborations;
- documentation/historical archive.

Acceptance:

- Historical factual claims retain traceable source context.
- Conflicting dates and spellings remain flagged rather than silently reconciled.
- Current practice is distinguished from historical identity and older archive material.
- Navigation, breadcrumb hierarchy and biography chronology agree.

## M07 — Regression, CI and release readiness

Status: full CI is green on commit `b140acc19f409d3bfd262a88b8c92181800f28cb` (run [48327341744](https://github.com/ilyaminineli/eli_lab_official/actions/runs/48327341744)). The run passed 49/49 Node tests, strict route/dependency inventory, the manifest-backed artistic audit and 120 browser route/viewport checks. Browser QA reported zero axe violations, horizontal overflows, broken links, failed assets, page errors, canonical failures or failed interactions. The workflow is pinned to Ubuntu 24.04 to keep Playwright's system-dependency installation stable.

Existing coverage:

- Node 22 workflow on dev pushes and PRs; hosted runner pinned to Ubuntu 24.04.
- Sitemap generation and source validation.
- Node regression suite across the existing test files.
- Playwright desktop/mobile browser checks with axe-core.
- Browser screenshots and the whole-site route/dependency inventory are uploaded as workflow artifacts.

Remaining:

- Keep the latest green CI run and its route, artistic and browser evidence artifacts as the regression baseline for follow-up changes.
- Review the 16 classified non-work archive routes when their historical credits or publication state are edited.
- Expand tests around manifest-to-page consistency, route aliases, media references and NXT copying.
- Distinguish source-level checks, local browser fixtures and production deployment verification.
- Keep physical-device and assistive-technology checks as explicit manual release gates.

Acceptance:

- CI passes on dev.
- Failures identify the exact page, record or asset.
- No production, real-device or screen-reader validation is claimed unless performed.
- Each milestone has a short acceptance report linked to the tested commit.

## Execution order

1. Review M01 route/dependency inventory and finish the legacy exception register.
2. Continue M02 by consolidating remaining renderer adapters around portfolio-core.js.
3. Keep M03 NXT template/tests as the only source for new page shells.
4. Use M04's whole-site inventory to resolve legacy route and asset gaps.
5. Continue M05 by verifying archive records cluster by cluster.
6. Complete M06 after historical content proof.
7. Keep M07 CI and browser QA green throughout all migrations.

## Preservation notes

- Customized Bootstrap-derived stylesheets and Bahnshift are part of the design system; do not replace them with stock Bootstrap.
- Preserve current page-specific visual composition while consolidating shared behavior.
- Preserve existing route URLs and legacy renderer entry points during migration.
- Do not remove jQuery/Bootstrap compatibility dependencies until all consumers are audited.
- Do not convert the site to a frontend framework or server-rendered application as part of these milestones.
