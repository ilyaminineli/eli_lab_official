# Page shell contract and audit

This contract describes the target shell for new and migrated portfolio pages. Legacy pages are not rewritten automatically; intentional differences belong in the exception registry.

## Required page regions

1. A valid document type and language.
2. UTF-8 charset and responsive viewport.
3. One page title, one meta description and one absolute canonical URL.
4. Shared stylesheets in the established order: customized Bootstrap-derived stylesheet, then `modern-business.css`, then any page-specific stylesheet.
5. A shared navigation mount.
6. A `main` landmark containing one meaningful H1, breadcrumb navigation and the page's content root.
7. A footer.
8. Shared scripts loaded in the existing compatibility order, with module code retaining module semantics.
9. Meaningful alternative text for informative media; empty alternative text only for decorative media.
10. No duplicate IDs or duplicate metadata.

## Paths and routes

- Root pages, category index pages and nested detail pages have different relative depths. Keep paths relative to the current document unless an explicit root-path helper is used.
- The breadcrumb map is authoritative for known parent routes. Do not manufacture destinations for unrecognized directory names.
- Keep historical route URLs stable during the shell migration. A moved route needs an explicit redirect or a compatibility page.

## Exception registry

Create `docs/page-shell-exceptions.json` only when an active legacy page has a confirmed reason not to meet one of the shell requirements. Each exception should include `path`, `rule`, `reason`, `owner` and `reviewAfter`. Avoid broad wildcard exceptions.

## Audit usage

Run `node scripts/site-audit.mjs`. The first run is intentionally a baseline inventory; issues are not silently fixed. Once baseline exceptions are reviewed, CI should fail on newly introduced violations while allowing documented legacy debt.
