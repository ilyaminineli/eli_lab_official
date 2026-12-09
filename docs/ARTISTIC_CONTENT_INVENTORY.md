# Artistic content inventory — working verification register

Working branch: dev  
Primary structured source: data/public-works.mjs  
Page/archive sources: current HTML destination pages and ARCHIVE_INVENTORY.md  
Status: source-backed working register, not a final artist-approved catalogue. `scripts/artistic-content-audit.mjs` now checks every `PUBLIC_WORKS` record against its local page, declared thumbnail files, page image references, generic-placeholder filenames and thumbnail reuse. CI stores the record-level JSON report at `artifacts/artistic-content-audit.json`. A manifest entry and existing page prove that the site currently represents a record; they do not independently prove authorship, medium, date, title history or collaborator roles.


## Tracked media baseline

A direct count of tracked Git blobs under `images/` on the current `dev` tree gives **631 files**: 525 PNG, 37 JPG, 30 JPEG, 35 MP4, two TTF, one SVG and one TXT. That is 592 raster image files plus video, typeface, vector and source-note files. Directory entries are not counted.

| Tracked cluster | File count | What the count establishes |
|---|---:|---|
| `images/Animation/Tetopocalypsis*` | 16 | Ten numbered primary images and six additional images are present; identity as a standalone work remains unverified. |
| `images/Animation/the_last_day_of_KT*` | 17 | JPG/PNG and additional stills are present; duplicate formats should be treated as export variants until checked. |
| `images/Animation/triple_baka_screens*` | 5 | Five screenshot files are present across JPG/PNG variants. |
| `images/CG/3D ESSENTIALS (2020-2021)/` | 12 | Twelve study files are present in the named cluster. |
| `images/CG/Latest/` | 2 | Bloody and Bloody 2 are represented by two files. |
| `images/CG/Teto/` | 52 | A large Teto-related CG cluster exists; it must not automatically be split into independent works. |
| `images/CG Design Ilya Minin (Eli)/` | 24 | Design, mockup, motion-design and online-shop assets are tracked together. |
| `images/CG For Site/` | 66 | Site-support material includes separate 3D, album-cover and event/design groupings. |
| `images/Artwork/` | 49 | Physical-practice folders contain graphics, installation, mixed-technique, painting and single-photo material. |
| `images/Photoseries/` | 46 | Named photographic series and their previews are present. |
| `images/Serial Experiments Lens/` | 49 | Parent-series, set and Uncanny Bar imagery are present in one archive cluster. |
| `images/Collaborations/` | 17 | Image material exists for the collaboration taxonomy; filenames do not prove individual roles. |
| `images/Performances/` | 7 | Performance documentation and the Meatpacking source note/artwork files are present. |

These counts are path-based. They are not counts of artworks, unique photographs, final exports or verified credits. The same visual may exist in multiple formats, and supporting design material may live beside portfolio assets. Use the source project, dated documentation or artist confirmation to determine identity and relationships.

## Verification states

- **Page-backed:** the current manifest points to an existing page; the title and record structure are represented on the site.
- **Asset-backed:** the page or manifest points to an existing local media file. This proves file availability, not necessarily that the file is the correct representative artwork image.
- **Needs source proof:** original project file, release metadata, exhibition record, dated archive or artist confirmation has not been attached to this register.
- **Noindex / hold:** keep the page available as an internal archive record, but do not promote it into search indexing or directory presentation until the record is defensible.

## Animation and video work

| Record | Existing page | Current site evidence | Verification still needed |
|---|---|---|---|
| EWP Project | html/projects/animation/ewp_project.html | Manifest record and dedicated page; archive inventory gives 2019–2023 | Confirm final title, date range, installation/film distinction and selected image set |
| Daly Syndrome | html/projects/animation/daly_syndrome.html | Manifest record and dedicated page; listed as in development | Confirm current status, dates and final media selection |
| Get Hit Below | html/projects/animation/get_hit_below.html | Dedicated page; manifest currently points to a Daly Syndrome image | Confirm whether standalone work, sequence/section or incorrectly assigned preview |
| Bogorodskoe | html/projects/animation/bogorodskoe.html | Dedicated page; archive inventory gives 2022 and a collaboration with Julia Baranyuk | Verify credit wording, project identity and generic WIP preview |
| The Last Day of Kasane Teto | html/projects/animation/the_last_day_of_kasane_teto.html | Dedicated page; archive inventory lists 2025 | Confirm release date, production credits and final still sequence |
| Triple Baka | html/projects/animation/triple_baka_by_ilya_minin_(eli).html | Dedicated page; archive inventory lists 2025 | Confirm spelling, version and credit/voicebank attribution |
| 山は覚えている | html/projects/animation/yama-ha-oboeteiru.html | Dedicated page and manifest record | Confirm title reading, medium, date and project-specific preview |
| Tetopocalypsis | image cluster only | Image archive lists Tetopocalypsis and additional stills | Do not create a work record until identity, chronology, media and relation to other Teto work are confirmed |

## CGI and 3D

| Cluster / record | Existing route or source | Current site evidence | Verification still needed |
|---|---|---|---|
| 3D Essentials (2020–2021) | html/extra/art_practice/cgi/essentials.html | Dedicated page and manifest record | Identify constituent studies; retain one parent record unless separate works are evidenced |
| Semi-Spatial Apartment | html/extra/art_practice/cgi/semi_spatial_apartment.html | Dedicated page and manifest record | Confirm title styling, date, intended series and image sequence |
| Bloody / Bloody 2 | images/CG/Latest/ | Cluster noted in ARCHIVE_INVENTORY.md | Establish separate works or variants and link to project source |
| CG Teto | images/CG/Teto/ | Cluster noted in ARCHIVE_INVENTORY.md | Determine relation to animation/music-video projects before creating a separate record |
| Bonza, mockups, motion design, online shop | images/CG Design Ilya Minin (Eli)/ | Design cluster noted in archive inventory | Separate commissioned/client design from personal artwork and supporting production assets |
| CG For Site | images/CG For Site/ | Site-design cluster documented in archive inventory | Keep album covers, event graphics, logo studies and interface assets separate from portfolio work unless independently authored as works |

## Physical work and photography

| Record / cluster | Existing page | Current site evidence | Verification still needed |
|---|---|---|---|
| No Skin | html/extra/art_practice/installations/noskin.html | Dedicated page; manifest describes object work, 2022, plastic bust, lamp and coloured paper | Confirm full object description, exact material wording and original text provenance |
| A Gift to a Jewish Fund | html/extra/art_practice/graphics.html | Page captions name a four-sheet 2022 collection and list drawing materials | Confirm original title spelling, sequence completeness and whether sheets form one parent work |
| Painting Studies | html/extra/art_practice/painting.html | Dedicated archive page and manifest route | Identify each work separately only where title/date evidence exists |
| Mixed Technique | html/extra/art_practice/mixed_tech.html | Dedicated archive page and manifest route | Confirm which images belong to one series and which are independent works |
| Single Photographs | html/extra/art_practice/single_photos.html | Dedicated archive page and manifest route | Keep separate photographs as an archive group until titles/dates are sourced |
| Autoportrait / Portraits / Unreal | html/extra/art_practice/photoseries/ | Dedicated photo-series pages and manifest records | Verify parent/child relations, original sequence order and image-caption provenance |
| Orthofuture / London Hello | html/extra/art_practice/photoseries/orthofuture.html; londonhello.html | Dedicated pages and manifest records | Verify title/date/caption provenance and relation to other photo series |
| Serial Experiments Lens | html/extra/art_practice/serial_experiments_lens.html | Parent page and manifest record | Establish series structure; do not flatten children into unrelated works |
| Serial Experiments Lens: Set 1 | html/extra/art_practice/serial_experiments_lens/set_one.html | Dedicated child page and manifest record | Confirm date span and relationship to parent |
| Uncanny Bar | html/extra/art_practice/serial_experiments_lens/uncanny_bar.html | Dedicated child page and manifest record | Verify irregular image numbering and original sequence |
| Пацанский балет | html/extra/art_practice/photoseries/patsansky_ballet.html | Manifest describes a 2026 ceramic-relief body of work with photographic documentation | Confirm whether the photographic page accurately represents the physical work and final image count |

## Audio and sound

| Record | Existing page | Current site evidence | Verification still needed |
|---|---|---|---|
| eli_lab (Ilya Minin) | html/projects/audio/eli.html | Artist-led sound and multimedia index | Verify release inventory and distinguish releases, experiments, aliases and documentation |
| Geztålt | html/projects/audio/geztalt.html | Dedicated project page and media preview | Confirm title diacritics, project collaborators and relationship with interview |
| Tanerlach | html/projects/audio/tanerlach.html | Dedicated page; manifest currently reuses a Geztålt image | Confirm correct artwork/preview identity |
| しあわせがこわい | html/projects/audio/shiawase-ga-kowai.html | Dedicated page; manifest currently uses a generic WIP image | Confirm release title, date, voicebank/performer credits and final cover art |
| Someone's voice (だれかの声) | html/projects/audio/someones-voice.html | Dedicated page; manifest currently uses a generic WIP image | Confirm release title, date and Akane Iirai attribution from source files |
| Epäorgaanistenrakenteidenkierrätys | html/projects/audio/eli/epaorgaanistenrakenteidekierratys.html | Dedicated release page and cover asset | Verify original release metadata, title orthography and date |
| Lab Announcement 3 | html/projects/audio/eli/lab_anouncement_3.html | Dedicated release page and Bandcamp record; the page shows 06.06.2023 and credits Romaner for design/cover; [Bandcamp confirms 6 June 2023 and credits Romaner for the cover](https://eliasadams.bandcamp.com/album/lab-announcement-3) | Manifest thumbnail is still generic WIP. `images/eli_lab/mus_albums/laban3.png` is a possible local image candidate, but has not been matched to the live Bandcamp artwork; do not promote it until that comparison is verified |
| Geztålt interview | html/projects/audio/geztalt/gez_interview.html | Dedicated interview route and Geztålt-related image | Confirm publication date, publisher and interview title transliteration |

## Interactive work and games

| Record | Existing page | Current publication state | Verification still needed |
|---|---|---|---|
| Belial | html/projects/interactive/belial.html | Indexable interactive/software record | Confirm supported platforms, current version and representative interface/media |
| metaLiminaL | html/projects/games/metaliminal.html | Indexable game record | Confirm release/status and current playable build |
| Outsider | html/projects/games/outsider.html | Retained as noindex | Verify page content, production credits and project-specific media before indexing |
| Sleepdom | html/projects/games/sleepdom.html | Retained as noindex; no verified project-specific thumbnail in manifest | Confirm whether a distinct project record and surviving assets exist |
| Night Mafia | html/projects/games/night_mafia.html | Retained as noindex; page flagged in archive inventory as containing placeholder copy | Verify project identity and original media before rewriting |
| Desolation Odyssey | html/projects/games/desolation_odissey.html | Retained as noindex; current page reuses Metaliminal imagery/text | Verify spelling/title, project identity and media independently |
| Elysium | html/projects/games/elysium.html | Retained as noindex; current page reuses Metaliminal imagery/text | Verify project identity and media independently |

## Collaborations, exhibitions and live documentation

- The collaboration index and individual collaborator pages remain their own people/relationship taxonomy. Do not infer roles from filenames or assume every collaborator page is itself a work.
- Meatpacking Biennale: Part 1 (2022) has a dedicated performance page and associated artwork images. Keep the event record distinct from displayed/exhibited works; verify programme, venue and complete participant credits.
- Concert at LA has a dedicated live-event documentation page and a list of production roles. Verify role labels and date/location against the original event record before reusing those credits elsewhere.
- Exhibition, performance and live-event indexes should point to event records; they should not convert every image or participant into an independent work record.

## Automated manifest audit — verified structural findings

Latest audited `PUBLIC_WORKS` report: `artifacts/artistic-content-audit.json` from CI commit `501a72352acbec78a046f9d292cd2e3489af94b6` (run [48300655186](https://github.com/ilyaminineli/eli_lab_official/actions/runs/48300655186)). The report found all 41 manifest pages and all 38 declared thumbnail files present, zero broken static page-image references and zero empty alt attributes across the audited work pages. It still identifies five generic-placeholder assignments and three shared-preview groups for editorial proof. This is a structural report, not an artist-approved catalogue.

| Check | Result |
|---|---:|
| Manifest work records | 41 |
| Dedicated page files present | 41 |
| Declared thumbnail / featured-thumbnail references | 38 |
| Declared local thumbnail files present | 38 |
| Missing pages / thumbnails | 0 / 0 |
| Broken local static image references on work pages | 0 |
| Work pages containing static \`<img>\` elements | 26 |
| Work pages with no static \`<img>\` elements | 15 |
| Static images with empty `alt` attributes | 0 |
| Generic placeholder thumbnails detected by filename | 5 |
| Shared-thumbnail groups | 3 |
| Public records kept non-indexable | 5 |
| Public records excluded from directory display | 26 |

The 15 pages without a static `<img>` should not automatically be classified as media-less: some pages rely on embedded video/audio or other documentation. The five previously empty alt values on the Concert at LA carousel were reviewed against the actual images and replaced with contextual descriptions; the latest audit now reports zero empty alt values. The generic-placeholder and shared-thumbnail groups are still listed below for source-backed editorial verification.

### Generic placeholder assignments

The manifest still points to the generic \`images/workinprogress 750x500.png\` preview for:

- Bogorodskoe
- 山は覚えている
- しあわせがこわい
- Someone's voice (だれかの声)
- Lab Announcement 3

The image file exists. Its presence is not evidence that it represents any of these works.

### Page-level placeholder reuse and release-source checks

The five manifest placeholder assignments are not all equivalent:

- **Bogorodskoe**, **山は覚えている**, **しあわせがこわい** and **Someone's voice (だれかの声)** each call the page carousel with the same generic `workinprogress 750x500.png` image twice. The detail pages therefore repeat the placeholder rather than supplying a project-specific visual. No matching source media is identified in those page definitions.
- **Lab Announcement 3** uses a Bandcamp release embed rather than a local static image. Its detail page already records `06.06, 2023` and `design & cover: Romaner`; the [Bandcamp release record](https://eliasadams.bandcamp.com/album/lab-announcement-3) independently confirms 6 June 2023 and credits Romaner for the cover. The tracked `images/eli_lab/mus_albums/laban3.png` is a plausible local candidate, but it has not been matched to the live artwork and must not yet replace the manifest placeholder.

A repository filename scan found no clearly named project-specific image/video assets for the first four pages. That is a search result, not proof that the original project media does not exist. The 35 tracked MP4 files are mostly social-media highlight clips, plus motion-design demos; none is safely attributable to these four works from the current page/archive evidence.

Do not promote a placeholder, a related event photograph, or an unrelated archive clip as a work thumbnail merely to make the directory look complete. Keep the current record and request/source-check the actual cover or representative frame.

### Shared preview assignments

- \`images/Geztalt/geztalt_scr_2.png\` is assigned to Geztålt, Geztålt interview and Tanerlach.
- \`images/Photoseries/set 1  portraits /portraits_preview.png\` is assigned to Autoportrait and Portraits.
- \`images/workinprogress 750x500.png\` is shared by the five placeholder records listed above.

Do not split, duplicate or silently reassign these records based on preview filenames. Confirm the intended image against the original project/release assets or with the artist.


## Manifest-level caution list

1. Generic WIP preview reused for Bogorodskoe, 山は覚えている, しあわせがこわい, Someone's voice and Lab Announcement 3. These are archive placeholders, not confirmed representative artwork.
2. Get Hit Below currently references a Daly Syndrome image.
3. Tanerlach currently references a Geztålt image.
4. Non-indexable game pages are intentionally retained; do not make them indexable merely to fill category grids.
5. CG Design and CG For Site contain commissioned/design/support assets mixed with potential personal works. Preserve that distinction.
6. Serial Experiments Lens child pages should remain grouped under the parent taxonomy unless evidence establishes otherwise.

## Automated structural audit boundary

The audit reports file/page presence, visible page headings, embedded image references, missing alt text, generic placeholder filenames and shared thumbnail use. A file existing at a path does not establish that it depicts the named work. The audit does not infer artistic identity from a filename and does not promote, rename or reattribute any record. Generic previews and repeated thumbnails remain editorial review items even when the build passes.

## Promotion rule

A record may move from working inventory to verified/indexable only after title, identity, date (when displayed), medium/format, attribution, page relationship and at least one representative asset have supporting evidence. Keep unresolved records in the archive with an explicit status; do not invent metadata to complete a card.
