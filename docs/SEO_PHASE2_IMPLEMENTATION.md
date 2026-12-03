# SEO Phase 2 implementation

## Public-content source of truth

`data/public-works.mjs` is the publication manifest used by the homepage, the Animation, Sound / Music, Games and Interactive project directories, the sitemap generator, source validation and browser QA.

Each work has a stable ID, route, category, thumbnail (when a project-specific thumbnail is verified), alternative text, description, language, publication status and explicit indexability/directory flags. Public noindex archive pages remain in the manifest but are not published to the XML sitemap. Directory routes are declared separately.

## Commands

```sh
npm run build
npm test
npm run qa:browser
```

- `npm run build` regenerates `sitemap.xml` deterministically, then validates route files, title/description/canonical/robots metadata, social metadata uniqueness, sitemap coverage, `robots.txt`, manifest thumbnails and internal links.
- `npm test` runs regression tests for manifest constraints, sitemap determinism and validator behavior.
- `npm run qa:browser` serves the static site locally and checks indexable routes at desktop and mobile sizes, plus narrow mobile and 200% zoom-equivalent reflow. It records screenshots, checks images and links, tests the mobile navigation and skip link, and runs axe-core against WCAG 2.2 AA tags.

Browser QA dependencies are installed temporarily by the GitHub Actions workflow; they are not production runtime dependencies.

## Editorial policy for incomplete archive entries

A missing verified thumbnail is represented as `null`, not replaced with artwork from another project. Existing noindex policy is preserved for incomplete legacy game pages. Do not mark a work indexable or assign a project-specific image until its public record supports that decision.

## CI

The `Phase 2 site validation` workflow runs on pushes to `main` and `seo-phase2-implementation`, and on pull requests into `main`. It runs the generator/validator, regression tests and Playwright browser QA, then uploads the browser report and screenshots.
