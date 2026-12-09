# Biography and historical-source reconciliation

Working branch: dev  
Primary current source: html/extra/brief_history.html  
Supporting archive context: ARCHIVE_INVENTORY.md and linked project, event and collaborator pages.

This document is a reconciliation register, not replacement biography copy. The existing page is a historical source whose claims should be preserved and checked before the site is reorganized. It is not assumed to be a current CV.

## Editorial model

Keep four layers separate:

1. **Current practice:** a present-tense, concise account of the work currently being made.
2. **Biography:** a stable narrative with only confirmed milestones.
3. **Timeline:** dated events and works with explicit source references.
4. **Historical archive:** older role descriptions, aliases, project descriptions and records preserved with provenance.

Use Ilya Minin (Eli) / eli_lab for current identity. Retain historical ELIAS ADAMS references as archival provenance where the source material uses them; do not silently rewrite old credits or file labels.

## Claims currently present in the historical page

| Topic                        | Existing page statement                                                                                         | Reconciliation note                                                                                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Practice                     | CGI, animation, sound art, new media, video, installation, performance and collaborations                       | Treat as historical self-description. Refresh current-practice text separately rather than rewriting the historic statement without review.                   |
| Education                    | Rodchenko Moscow School of Photography and Multimedia; specialization in Sound Art, Video Art and New Media Art | Institution and programme wording need confirmation against certificates or the artist's preferred public description. No study dates are supplied.           |
| EWP Project                  | 2019–2023; CG animation installation                                                                            | Project page and manifest also describe this date range. Confirm whether the work is an installation, film or both before standardizing the format label.     |
| The Last Day of Kasane Teto  | 2025; digital animation / music video                                                                           | Cross-check release date, production credits and whether music/voicebank credits are complete.                                                                |
| Triple Baka                  | 2025; biographical surrealist animation                                                                         | Preserve the existing description as archival copy pending confirmation of final title, version and credit wording.                                           |
| Daly Syndrome                | 2023–present; animated film in development                                                                      | Replace the stale date expression only after current status and intended public wording are confirmed.                                                        |
| Meatpacking Biennale: Part 1 | February 2022                                                                                                   | Dedicated event page supplies a February 22, 2022 record. Confirm time, venue and programme from the event source before using them in a condensed biography. |
| Meatpacking Biennale: Part 2 | October 2022                                                                                                    | Appears in the history page; attach a distinct event record/source before presenting it as a separate verified event.                                         |
| Lectures                     | Peredelano Conf and Moscow State University, October 2023                                                       | Page states month/year and topic but provides no organizer/programme links. Confirm official event naming and lecture titles.                                 |

## Employment and professional history: open reconciliation

The history page mixes organizations, project names, role descriptions and date ranges in one sequence. Do not copy it into structured records until attribution boundaries are confirmed.

| Existing entry                                                 | Existing dates / duration                | Issue to resolve                                                                                                                                          |
| -------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio SHUM, Lachesis, Nizhny Novgorod State Museum, GRIG Film | June 2024 — October 2024 (5 months)      | Several organizations/projects are grouped with one role and date range. Identify the actual employer/client and which credits belong to each production. |
| Creative Unit                                                  | April 2023 — February 2024 (11 months)   | Confirm whether employment, collective, commissioned project or studio role; confirm inclusive duration convention.                                       |
| Merry's                                                        | October 2022 — December 2023 (3 months)  | Displayed dates span about 15 calendar months, so the listed duration conflicts with the date range. Do not silently choose one.                          |
| VATAGA Team                                                    | August 2020 — Present (5 years 2 months) | Duration is a stale snapshot. Confirm whether the relationship is ongoing and the public credit wording.                                                  |
| eli_lab / freelance                                            | June 2016 — Present (9 years 4 months)   | Duration is a stale snapshot. Confirm start date and whether this is the intended public professional-history entry.                                      |
| Foxcride Studio                                                | November 2021 — October 2022 (1 year)    | Date range and approximate duration agree; verify title and responsibilities against a source before final publication.                                   |
| PIKE STUDIO                                                    | March 2017 — May 2020 (3 years 3 months) | Date range is broadly consistent with inclusive month counting. Confirm studio name, ownership description and role wording.                              |

Do not replace static durations with computed durations until underlying start/end dates and the meaning of “Present” are confirmed. A clean timeline should store factual start date, optional end date, source and current/ended status separately.

## Event chronology currently listed

The historical page lists these events or event-related activities:

- PPP performance — 2018.
- MUSE performance — 2019.
- PATTERN group exhibition and multiple performance/exhibition records — 2021.
- Meatpacking Biennale: Part 1 — February 2022.
- Meatpacking Biennale: Part 2 — October 2022.
- Peredelano Conf lecture/master class and Moscow State University lecture — October 2023.

The 2021 items are compressed descriptions rather than full event records. Split them only when a programme/catalogue, dated documentation or artist confirmation provides a distinct event identity. Avoid duplicating one event across exhibitions, performances and lectures without a clear relationship.

## Data and page architecture for the reconciliation

When facts are confirmed, use one normalized record per distinct event or professional engagement:

- stable id;
- public title / organization;
- type (employment, commission, exhibition, performance, lecture, collaboration);
- start date and optional end date;
- role(s) and scope;
- location / venue only when verified;
- source reference and proof status;
- related work IDs, where a relation is documented.

Biography prose should be generated or curated from those verified records; it should not become a second untracked source of dates and credits.

## Proof still required

Check against source material before treating the history as current:

- artist-approved CV and education wording;
- employment/commission contracts, project credits or dated portfolio records for grouped engagements;
- event programmes/catalogues for 2021–2023;
- final status, format and credit sheets for animation and music releases;
- preferred public spelling for organizations, aliases, titles and collaborator roles.

Until then, preserve the existing page and mark discrepancies here. Do not silently correct or erase historical claims.

## Cross-source page review

This pass compares the historical page with other tracked site sources. Agreement between two portfolio pages is useful editorial evidence, but it is not independent proof such as an event programme, contract, release record or artist-approved CV.

| Claim                             | Tracked corroborating page/source                                                                                  | What agrees                                                                                                                                                  | What remains unresolved                                                                                                                                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current practice                  | `html/nav/about.html`                                                                                              | The current About page describes work across CGI, experimental animation, video art, sound, interactive media and performance.                               | Keep this present-tense practice summary separate from the historical biography's longer project, education and employment chronology.                                                                                                                      |
| EWP Project                       | `html/projects/animation/ewp_project.html`; `ARCHIVE_INVENTORY.md`                                                 | The dedicated page and historical biography both give 2019–2023; the dedicated page describes CG animation about a traveler returning to a changed hometown. | The dedicated page uses “CG animation”; the historical biography says “CG Animation Installation”. Do not standardize the installation/film distinction without source confirmation.                                                                        |
| Daly Syndrome                     | `html/projects/animation/daly_syndrome.html`; `ARCHIVE_INVENTORY.md`                                               | The dedicated page describes an animation project in development; the archive inventory also treats it as in development.                                    | The historical biography gives “2023–present”. The page does not establish a start/end range or current status date. Confirm the intended public status and whether 2023 is the correct start year.                                                         |
| The Last Day of Kasane Teto       | `html/projects/animation/the_last_day_of_kasane_teto.html`; `ARCHIVE_INVENTORY.md`                                 | A dedicated page and archive record now exist for the work, replacing the older unrelated image assignment.                                                  | The 2025 year is still sourced from the historical biography and archive inventory; the dedicated page metadata does not independently establish a release date or complete credits.                                                                        |
| Triple Baka                       | `html/projects/animation/triple_baka_by_ilya_minin_(eli).html`; `ARCHIVE_INVENTORY.md`                             | A dedicated page and archive record now exist for the work, replacing the older unrelated image assignment.                                                  | The 2025 year and final credit/version wording still need release/source confirmation.                                                                                                                                                                      |
| Meatpacking Biennale: Part 1      | `html/extra/performances.html`; `html/extra/performances/meatpacking_biennale.html`; `html/extra/exhibitions.html` | The performance index and detail page both carry February 22, 2022, 19:00; the history page also lists February 2022.                                        | No venue or official programme is linked. The index/detail wording “19:00 PM” is internally redundant; do not silently normalize the event record without checking its source.                                                                              |
| Meatpacking Biennale: Part 2      | `html/extra/brief_history.html`                                                                                    | The historical biography lists a Part 2 in October 2022.                                                                                                     | No separate dedicated event route or programme source was found in the current page set. Keep it as a historical-page claim until its distinct event identity is documented.                                                                                |
| 2021 performances and exhibitions | `html/extra/brief_history.html`; exhibition/performance indexes                                                    | The historical biography lists several 2021 activities by title or programme.                                                                                | The 2021 entries are compressed in the biography and do not yet map cleanly to separate event records. Do not create duplicate event records without programmes or dated documentation.                                                                     |
| Lectures and master classes       | `html/extra/brief_history.html`                                                                                    | The historical page names Peredelano Conf and Moscow State University, both in October 2023.                                                                 | These remain historical-page-only claims in the tracked page set; event programme links, official lecture titles and organizer wording are absent.                                                                                                          |
| Professional engagements          | `html/extra/brief_history.html`                                                                                    | The historical page supplies organization/project names, role descriptions and date ranges.                                                                  | No independent employment/commission source is linked. The Merry's duration conflicts with its displayed dates; VATAGA and freelance durations are stale snapshots; the Studio SHUM/Lachesis/Museum/GRIG Film group does not establish one employer/client. |

### Reconciliation decisions

- Keep `html/extra/brief_history.html` intact as a historical source while the current About page remains the present-practice entry point.
- Only copy cross-page-agreed facts into a new structured biography/timeline after checking whether the sources represent the same underlying event or work.
- Prefer exact start/end dates and source fields over duration strings such as “5 years 2 months”. A duration is a time-sensitive display, not a stable historical fact.
- Preserve project-format wording differences where the source record has not resolved them.
- Do not add a venue, participant role, release date, employer relationship or lecture title from inference.
