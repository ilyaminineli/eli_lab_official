# Route classification register — M01 / M04

Working branch: dev  
Source of published work/directory routes: data/public-works.mjs  
Source of active non-work route policy: data/route-classifications.json  
Source of reviewed NXT shell exceptions: docs/page-shell-exceptions.json

## Current route inventory

The whole-site inventory separates active pages, historical HTML under old_pages/, and the canonical NXT template. It compares active routes with the public work/directory manifest, but does not force every HTML page into the artwork manifest.

The current active non-manifest route family consists of:

- 15 routes under html/projects/collaborations/, retained as collaboration-area archive pages.
- html/workinprogress.html, retained as an archive-status page.

These routes are not verified standalone work records. They remain accessible through existing site navigation and internal links, use noindex, follow, and are excluded from the public work sitemap. Their page body and historical credits are preserved pending editorial review.

## Collaboration archive routes

- /html/projects/collaborations/anna_mikhaylova.html
- /html/projects/collaborations/asya_melnikova.html
- /html/projects/collaborations/blikk.html
- /html/projects/collaborations/dynakyris.html
- /html/projects/collaborations/e6/Lupen.html
- /html/projects/collaborations/e6/zadek.html
- /html/projects/collaborations/georgiy_orlov_Davydovsky.html
- /html/projects/collaborations/igor_yanovsky.html
- /html/projects/collaborations/julia_baranyuk.html
- /html/projects/collaborations/marysia_izdebska.html
- /html/projects/collaborations/nipagana.html
- /html/projects/collaborations/oleg_makarov.html
- /html/projects/collaborations/romaner.html
- /html/projects/collaborations/sasha_e__b.html
- /html/projects/collaborations/varvara_kuleshova.html

The route family indicates where a page is filed; it does not establish a person's role, contribution, or authorship. Those facts remain subject to historical-source review.

## Archive status route

- /html/workinprogress.html

This page communicates that underlying archive documentation is incomplete. It is intentionally not a directory/work manifest entry and remains noindex.

## Shell exceptions

- index.html keeps the homepage's bespoke hero-carousel composition. It is not forced into the NXT content-page shell, but remains covered by shared navigation, landmark, route, dependency and browser checks. This exception is recorded in docs/page-shell-exceptions.json with owner and review date.

## Guardrails

- Every active route must either be in data/public-works.mjs or data/route-classifications.json.
- A route classification cannot silently make a non-work page indexable or add it to the sitemap.
- Archive routes must have a unique self-canonical URL and noindex, follow.
- A policy entry that points to a missing page or a page promoted into the public work manifest is stale and fails the inventory.
- The only NXT v1 shell exception is the homepage. Do not create wildcard exceptions.
- An artist-approved content decision may later promote an archive route to the public work manifest, but that requires a separate, explicit editorial change.
