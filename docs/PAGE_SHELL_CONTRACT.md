# Page shell contract

This is the target contract for new and migrated portfolio pages. It is deliberately conservative: older pages remain compatible while being migrated in batches.

## Required regions

- Document language, UTF-8 charset and responsive viewport.
- Exactly one page title, meta description and absolute canonical URL.
- Shared stylesheets in established order: customized Bootstrap-derived stylesheet, then `modern-business.css`, then page-specific CSS.
- Shared navigation mount.
- A `main` landmark containing exactly one meaningful H1, breadcrumb navigation and page content root.
- Footer.
- Shared scripts loaded in the established compatibility order. Module scripts retain module semantics.
- Informative images have contextual alternatives; decorative images use empty alt text.
- No duplicate IDs or duplicate title/description/canonical metadata.

## Routes and paths

- Root, category and nested detail pages have different relative path depths. Resolve paths relative to the source page and test them; don't guess.
- `js/breadcrumb-map.js` is the source of known breadcrumb parent routes. Never manufacture links for unknown folders.
- Preserve existing URLs. Retired routes require an explicit redirect or compatibility page.

## Legacy exceptions

A page that cannot yet satisfy a rule must be listed in `docs/page-shell-exceptions.json` with `path`, `rule`, `reason`, `owner` and `reviewAfter`. Exceptions should be specific, not broad wildcards.

## Validation

- `npm run audit:site` checks static references and shell rules and reports legacy debt.
- `npm test` checks representative invariants and breadcrumb destinations.
- Audit failures must be triaged; do not auto-rewrite archive paths or metadata.
- Passing local source checks does not establish production deployment, real-browser behavior or screen-reader conformance.
