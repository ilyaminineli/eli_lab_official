# eli_lab_official — architecture and content-system milestones

This document continues the existing static site architecture. It supplements `ARCHIVE_INVENTORY.md`; it does not replace that inventory or authorize a framework migration.

## Non-negotiable constraints

- Preserve the current static HTML hosting model and Vercel deployment.
- Preserve customized Bootstrap-derived CSS and current visual identity.
- Keep existing URLs and relative asset paths stable unless a deliberate redirect/migration is provided.
- Reuse current renderers and page structures during migration; do not create a second site or disconnected template system.
- Do not infer artwork titles, dates, media identity, collaborators, or project relationships from filenames alone.
- Keep historical ELIAS ADAMS references as archival provenance where appropriate.
- Keep NXT as the canonical copy-and-paste source once its contract and tests are established.

## Current baseline (2026-12-09)

- Default branch: `main`.
- PR #1 (SEO, metadata, reading comfort and accessibility) is merged.
- The repository contains 76 active HTML files, 20 non-minified JavaScript files, four CSS files, and 964 tracked paths in the recursive tree.
- `package.json` contains only `@vercel/analytics`; no build, lint or test scripts are defined. No `.github/workflows` files were found.
- Existing reusable renderers overlap: `projects_3.js`, `projects_4.js`, `projects_text.js`, `animaContent.js`, `artPracticeGallery.js`, and other domain modules.
- `ARCHIVE_INVENTORY.md` documents the current custom frontend layer and identifies archive clusters requiring editorial verification.

## M01 — Page contract and dependency normalization

**Goal:** Make every active HTML page follow an explicit, machine-checkable shell contract without mass-rewriting page internals.

Deliverables:
- Document the page-shell contract: metadata, canonical URL, shared CSS order, navigation mount, main landmark, page heading, breadcrumb mount, content root, footer and script loading.
- Generate a route inventory from tracked HTML files.
- Inventory shared CSS/JS dependencies, including legacy compatibility libraries.
- Maintain a route-level exception registry for historical pages with intentional shell differences.
- Add a validator for local references, IDs, heading/main landmarks, duplicate metadata, script/style existence and canonical uniqueness. Validation must not rewrite content automatically.

Acceptance:
- All HTML files are classified as active, archived or intentionally non-indexable.
- Every active HTML page passes the shell contract or has a documented exception.
- No asset/link is rewritten from a guessed relative path.
- Validator exits non-zero on new regressions and produces a concise report.

## M02 — Shared content model and renderer consolidation

**Goal:** Define one shared content record contract and a small set of semantic renderers while preserving existing DOM classes and CSS.

Initial fields:
- `id` (stable, optional until assigned)
- `title`, `summary` / `description`, `category`
- `href`
- `media` (`src`, `alt`, `type`, optional `poster`)
- `date` / `dateLabel` (only when verified)
- `status` (`published`, `archive-only`, `in-development`, `incomplete-record`)
- `provenance` / `notes` (internal editorial context)
- `collaborators` (only where verified)

Initial render patterns:
- project-card grid
- project feature list
- media gallery / image series
- collaborators list
- exhibition / performance / live-event chronology
- prose/content section

Migration:
- Introduce a small shared DOM helper or base renderer.
- Migrate page families in batches: All Projects, category indexes, art practice, collaborations, exhibitions, performances/live events.
- Keep compatibility adapters for existing public functions until all call sites are migrated.
- Omit missing data or label it honestly; never generate filler content.
- Set alt text according to the depicted work, not only the filename; retain empty alt for decorative images.

Acceptance:
- All project-card renderers share content validation and accessible DOM rules.
- Existing routes, visible content and core layouts remain stable.
- Every migrated page has a verified asset and meaningful link destination.
- No duplicate IDs, empty anchors or nested interactive elements are introduced.

## M03 — NXT template as canonical source

**Goal:** Make the existing NXT page/template the stable source for future copy-and-paste pages.

Deliverables:
- Explicit required/optional fields and shell sections.
- Rules for relative paths from root, category pages and nested detail pages.
- Shared navigation/breadcrumb loading-order contract.
- Metadata template with canonical, description, OG, Twitter and robots behavior.
- Media patterns for single images, galleries, video and audio.
- Accessibility requirements: landmark, one page H1, visible focus, image alternatives, keyboard-safe controls and reduced-motion support.
- Copy checklist and automated template-drift test.

Acceptance:
- New page generated from NXT validates without exceptions.
- Relative assets resolve for every supported depth.
- No duplicate title/description/canonical/OG tags.
- Breadcrumbs resolve only to known route destinations.
- Manual copy-and-paste changes to the shared shell are flagged by regression tests.

## M04 — Route, asset and metadata integrity

**Goal:** Protect the archive from broken links, missing media, duplicate pages and misleading indexation.

Deliverables:
- Local route checker covering HTML anchors, script sources, stylesheets, image `src`, `srcset`, `poster` and media sources.
- Asset existence checks with URL-decoding and case-sensitive path handling.
- Duplicate canonical and duplicate-title reports.
- Sitemap checks: existing indexable routes only, absolute canonical production URLs and no duplicates.
- robots/noindex consistency checks.
- Redirect inventory for intentionally retired routes.

Acceptance:
- Every indexable URL exists and maps one-to-one to a canonical page.
- Every local asset reference resolves or is explicitly allowlisted as external/dynamic.
- Every broken reference is fixed or documented with provenance.
- No archive records are removed because metadata is incomplete.

## M05 — Artistic content inventory and record completion

**Goal:** Convert the existing site and archive into a reliable, work-by-work inventory.

Priority clusters:
- Animation: Tetopocalypsis documentation, The Last Day of Kasane Teto, Triple Baka, EWP, Daly Syndrome, Bogorodskoe and `山は覚えている`.
- CGI/3D: 3D Essentials (2020–2021), semi-spatial_apartment, Bloody cluster, CG Teto cluster, CG design/Bonza, motion design, online shop assets and graphics.
- Physical/art practice: No Skin, Jewish gift, painting, mixed technique, single photos and photoseries.
- CG For Site: distinguish portfolio works from self-promotional/site assets, album covers, event graphics and logos before exposing them as standalone projects.
- Audio/music: verify releases, pages, dates, embeds, collaborators and voicebank credits.
- Collaborations, exhibitions, performances and live events: reconcile image evidence with historical text before assigning relationships.

Editorial rules:
- Distinguish project identity from image/file-cluster identity.
- Do not turn every file in a folder into a separate work.
- Do not treat repeated export variants as separate works without evidence.
- Track confidence/provenance internally.
- Publish only dates, titles, credits, media descriptions and relationships supported by source records or human confirmation.
- Preserve historical names and attribution while distinguishing current artist identity from archival aliases.

Acceptance:
- Every active archive card links to a real record, a valid archive category or an explicitly labelled incomplete-record page.
- No generic placeholder link masquerades as a complete project page.
- Every published work has at least one verified media asset and minimum metadata.
- Unresolved identity/metadata questions are listed for editorial review.

## M06 — Biography, practice and documentation architecture

**Goal:** Reorganize historical brief history without losing provenance.

Target structure:
- About / current practice
- Artist statement
- Biography
- Timeline
- Education and professional history
- Exhibitions
- Performances
- Lectures / talks
- Collaborations
- Documentation / historical archive

Acceptance:
- Every retained factual claim traces to the old source or a confirmed newer source.
- Conflicting dates/labels remain marked for review, not silently reconciled.
- Navigation and breadcrumbs match the route map.

## M07 — Regression, CI and release readiness

**Goal:** Prevent template drift, broken archive links and accessibility regressions.

Deliverables:
- Node-based tests using built-in APIs unless a dependency is justified.
- CI workflow for route/shell/metadata/assets and renderer unit tests.
- Fixtures for root, category and nested detail pages.
- Tests for missing optional metadata, missing media, duplicate IDs and unknown breadcrumb routes.
- Release checklist separating source checks from deployment checks and manual device/screen-reader review.

Acceptance:
- CI passes on the current main branch and blocks route/shell regressions.
- Test failures include the exact file and offending reference.
- Production-only checks are never reported as passed based solely on local source tests.

## Execution order

1. M01: route/shell/dependency inventory and validator.
2. M02: shared content schema and renderer primitives behind compatibility exports.
3. M03: validate NXT as the canonical source template.
4. M04: full route and asset integrity checks.
5. M05: verified content inventory; do not fabricate records.
6. M06: biography/history reorganization after factual reconciliation.
7. M07: tests in CI and release verification.

## Concrete observations to preserve

- `projects_3.js`, `projects_4.js`, `projects_text.js` and `animaContent.js` overlap in DOM generation and should converge behind shared primitives.
- `artPracticeGallery.js` has a separate pattern and should become an adapter to the shared renderer.
- `projects_text.js` renders headings and project cards; it needs semantic configuration rather than more duplicated implementations.
- `breadcrumb.js` currently searches for `.container .row .col-lg-12`, while `breadcrumb-map.js` supplies known route parents. Preserve compatibility while making route data explicit.
- Customized Bootstrap-derived layout classes are part of the design contract; retain them during renderer consolidation.
