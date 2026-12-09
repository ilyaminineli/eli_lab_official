# NXT — canonical page template

NXT is the canonical copy-and-paste source for new pages in eli_lab_official. Keep this file aligned with `docs/PAGE_SHELL_CONTRACT.md`.

## Template status

The repository tree checked for this milestone did not contain a file or directory named NXT. This document therefore specifies the contract but does not invent a new page implementation or claim that an existing route is already the NXT source. The intended source file must be identified from the project’s working copy before it is promoted.

## Copy checklist

- [ ] Set the document language, title, description and canonical URL.
- [ ] Preserve the established CSS order and customized Bootstrap-derived styles.
- [ ] Keep the shared nav mount and include the shared navigation script.
- [ ] Use one H1 inside the main landmark.
- [ ] Add the breadcrumb mount and ensure breadcrumb-map entries point to real routes.
- [ ] Add a stable content root and use the relevant shared renderer.
- [ ] Verify every href, image, stylesheet and script path from this page's directory depth.
- [ ] Use verified titles, dates, descriptions and credits only.
- [ ] Give informative images contextual alt text; use empty alt for decorative images.
- [ ] Include the shared footer and preserve existing navigation/route semantics.
- [ ] Run `npm test` and `npm run audit:site`.
- [ ] Perform browser checks at desktop and mobile widths before release.
