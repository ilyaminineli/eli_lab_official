/**
 * Authoritative public directory and work manifest.
 * Noindex archive records remain in PUBLIC_WORKS but are excluded from sitemap output.
 */
export const SITE_ORIGIN = "https://elilab.vercel.app";

export const PUBLIC_DIRECTORY_ROUTES = [
  ["/", "Home"],
  ["/html/nav/about.html", "About"],
  ["/html/nav/contact.html", "Contact"],
  ["/html/projects/all.html", "All Projects"],
  ["/html/projects/animation.html", "Animation / Video Art"],
  ["/html/projects/artwork.html", "Artwork / Physical Practice"],
  ["/html/projects/audio.html", "Sound / Music"],
  ["/html/projects/cgi.html", "CGI / 3D"],
  ["/html/projects/collaborations.html", "Collaborations"],
  ["/html/projects/games.html", "Games"],
  ["/html/projects/interactive.html", "Interactive Projects"],
  ["/html/extra/art_practice.html", "Art Practice"],
  ["/html/extra/art_practice/photoseries/portraits.html", "Portraits"],
  ["/html/extra/art_practice/photoseries/unreal.html", "Unreal"],
  ["/html/extra/art_practice/serial_experiments_lens.html", "Serial Experiments Lens"],
  ["/html/extra/art_practice/serial_experiments_lens/set_one.html", "Serial Experiments Lens: Set 1"],
  ["/html/extra/art_practice/serial_experiments_lens/uncanny_bar.html", "Uncanny Bar"],
  ["/html/extra/live_events/la1.html", "Concert at LA"],
  ["/html/extra/brief_history.html", "Biography and Artist History"],
  ["/html/extra/exhibitions.html", "Exhibitions"],
  ["/html/extra/live_events.html", "Live Events"],
  ["/html/extra/performances.html", "Performances"],
  ["/html/extra/videoart.html", "Video Art"],
  ["/html/extra/art_practice/cgi.html", "CGI / 3D Practice Archive"],
  ["/html/extra/art_practice/graphics.html", "Graphics"],
  ["/html/extra/art_practice/installations.html", "Installations"],
  ["/html/extra/art_practice/mixed_tech.html", "Mixed Technique"],
  ["/html/extra/art_practice/painting.html", "Painting"],
  ["/html/extra/art_practice/photoseries.html", "Photoseries"],
  ["/html/extra/art_practice/serial_experiments_lens.html", "Serial Experiments Lens"],
  ["/html/extra/art_practice/single_photos.html", "Single Photos"],
  ["/html/extra/art_practice/photoseries/autoportrait.html", "Autoportrait"],
  ["/html/extra/art_practice/photoseries/portraits.html", "Portraits"],
  ["/html/extra/art_practice/photoseries/unreal.html", "Unreal"],
  ["/html/extra/art_practice/cgi/essentials.html", "3D Essentials"],
  ["/html/extra/art_practice/cgi/semi_spatial_apartment.html", "Semi-Spatial Apartment"],

].map(([route, title]) => ({ route, title, language: "en" }));

const published = (record) => ({
  language: "en",
  public: true,
  publicationStatus: "published",
  ...record,
});

export const PUBLIC_WORKS = [
  published({ id: "bogorodskoe", title: "Bogorodskoe", route: "/html/projects/animation/bogorodskoe.html", category: "animation", thumbnail: "/images/workinprogress 750x500.png", alt: "Bogorodskoe animation archive preview", description: "Experimental short film created in 2022 with Yulia Baranyuk.", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "daly-syndrome", title: "Daly Syndrome", route: "/html/projects/animation/daly_syndrome.html", category: "animation", thumbnail: "/images/Daly Syndrome/daly_prew.png", alt: "Daly Syndrome animation preview", description: "Animated project in development, represented by its existing archive page.", indexable: true, showInDirectory: true, featured: true }),
  published({ id: "ewp-project", title: "EWP Project", route: "/html/projects/animation/ewp_project.html", category: "animation", thumbnail: "/images/EWP Project/ewp_scr_2.png", featuredThumbnail: "/images/EWP Project/ewp_scr_2_preview.png", alt: "EWP Project preview", description: "Experimental CGI and animation project developed between 2019 and 2023.", indexable: true, showInDirectory: true, featured: true }),
  published({ id: "get-hit-below", title: "Get Hit Below", route: "/html/projects/animation/get_hit_below.html", category: "animation", thumbnail: "/images/Daly Syndrome/daly_scrn_1.png", alt: "Get Hit Below archive image", description: "Animation archive entry with production credits and visual documentation preserved on its existing page.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "last-day-kasane-teto", title: "The Last Day of Kasane Teto", route: "/html/projects/animation/the_last_day_of_kasane_teto.html", category: "animation", thumbnail: "/images/Animation/the_last_day_of_KT (1).jpg", alt: "The Last Day of Kasane Teto animation still", description: "Animation centered on Kasane Teto, 2025. The image archive preserves documentation while the full record is being rebuilt.", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "triple-baka", title: "Triple Baka by Ilya Minin (Eli)", route: "/html/projects/animation/triple_baka_by_ilya_minin_(eli).html", category: "animation", thumbnail: "/images/Animation/triple_baka_screens (1).jpg", alt: "Triple Baka animation still", description: "2025 animation and music-video work. The image archive preserves documentation while the full record is being rebuilt.", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "yama-ha-oboeteiru", title: "山は覚えている", route: "/html/projects/animation/yama-ha-oboeteiru.html", category: "animation", thumbnail: "/images/workinprogress 750x500.png", alt: "山は覚えている archive preview", description: "Audiovisual and video-art work by Ilya Minin (Eli).", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "eli-audio", title: "eli_lab (Ilya Minin)", route: "/html/projects/audio/eli.html", category: "audio", thumbnail: "/images/eli_lab/eli_logo.png", alt: "eli_lab mark", description: "Artist-led sound and multimedia practice, with release and project records in the archive.", indexable: true, showInDirectory: true, featured: true }),
  published({ id: "geztalt", title: "Geztålt", route: "/html/projects/audio/geztalt.html", category: "audio", thumbnail: "/images/Geztalt/geztalt_scr_2.png", alt: "Geztålt project image", description: "Collaborative experimental music and cultural project.", indexable: true, showInDirectory: true, featured: true }),
  published({ id: "shiawase-ga-kowai", title: "しあわせがこわい", route: "/html/projects/audio/shiawase-ga-kowai.html", category: "audio", thumbnail: "/images/workinprogress 750x500.png", alt: "しあわせがこわい archive preview", description: "Original UTAU and vocal-synthesis work by Ilya Minin (Eli), featuring 友人 (Eugene).", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "someones-voice", title: "Someone's voice (だれかの声)", route: "/html/projects/audio/someones-voice.html", category: "audio", thumbnail: "/images/workinprogress 750x500.png", alt: "Someone's voice archive preview", description: "Original UTAU work featuring Akane Iirai (茜音イーライ).", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "tanerlach", title: "Tanerlach", route: "/html/projects/audio/tanerlach.html", category: "audio", thumbnail: "/images/Geztalt/geztalt_scr_2.png", alt: "Tanerlach archive image", description: "Electroacoustic pop project.", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "inorganic-structures-recycling", title: "Epäorgaanisten Rakenteiden Kierrätys", route: "/html/projects/audio/eli/epaorgaanistenrakenteidekierratys.html", category: "audio-release", thumbnail: "/images/eli_lab/mus_albums/epaorgan.png", alt: "Epäorgaanisten Rakenteiden Kierrätys release artwork", description: "Audio release described as a retrospective of a semi-hermetic autobiographical project, with electroacoustic and experimental music elements.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "lab-announcement-3", title: "Lab Announcement 3", route: "/html/projects/audio/eli/lab_anouncement_3.html", category: "audio-release", thumbnail: "/images/workinprogress 750x500.png", alt: "Lab Announcement 3 archive preview", description: "Audio release combining electroacoustics, processed field recordings, sparse analogue instrumentation, microtonality and granular synthesis.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "geztalt-interview", title: "Say 中刄长下 — Geztålt Interview", route: "/html/projects/audio/geztalt/gez_interview.html", category: "interview", thumbnail: "/images/Geztalt/geztalt_scr_2.png", alt: "Geztålt interview archive image", description: "Interview with multimedia conceptual artist Ilya Minin (Eli), published by Geztålt Lab and discussing contemporary art, creative associations and artistic practice.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "belial", title: "Belial", route: "/html/projects/interactive/belial.html", category: "interactive", thumbnail: "/images/Belial/belial_soft_preview.png", alt: "Belial software preview", description: "Software for sound-art performance and real-time sound generation, with tools for shaping and controlling sound during a performance.", indexable: true, showInDirectory: true, featured: true }),
  published({ id: "metaliminal", title: "metaLiminaL", route: "/html/projects/games/metaliminal.html", category: "games", thumbnail: "/images/Games/metaliminal/metaliminal_1.png", alt: "metaLiminaL game screenshot", description: "A liminal game project concerned with thresholds, transition, waiting, loss and movement between places and states.", indexable: true, showInDirectory: true, featured: false }),
  published({ id: "outsider", title: "Outsider", route: "/html/projects/games/outsider.html", category: "games", thumbnail: "/images/Games/outsider_preview_2.png", alt: "Outsider game preview", description: "Game project by Ilya Minin (Eli), with production credits and 2023 documentation preserved on the existing page.", indexable: false, showInDirectory: true, featured: true }),
  published({ id: "sleepdom", title: "Sleepdom", route: "/html/projects/games/sleepdom.html", category: "games", thumbnail: null, alt: "No verified project-specific thumbnail", description: "Archive entry retained with its existing noindex policy; the surviving page does not establish independent project-specific content.", indexable: false, showInDirectory: false, featured: false }),
  published({ id: "night-mafia", title: "Night Mafia", route: "/html/projects/games/night_mafia.html", category: "games", thumbnail: null, alt: "No verified project-specific thumbnail", description: "Archive entry retained with its existing noindex policy; the surviving page still contains placeholder copy and no verified project-specific imagery.", indexable: false, showInDirectory: false, featured: false }),
  published({ id: "desolation-odyssey", title: "Desolation Odyssey", route: "/html/projects/games/desolation_odissey.html", category: "games", thumbnail: null, alt: "No verified project-specific thumbnail", description: "Archive entry retained with its existing noindex policy; its current page reuses Metaliminal imagery and text pending editorial correction.", indexable: false, showInDirectory: false, featured: false }),
  published({ id: "elysium", title: "Elysium", route: "/html/projects/games/elysium.html", category: "games", thumbnail: null, alt: "No verified project-specific thumbnail", description: "Archive entry retained with its existing noindex policy; its current page reuses Metaliminal imagery and text pending editorial correction.", indexable: false, showInDirectory: false, featured: false }),
  published({ id: "semi-spatial-apartment", title: "Semi-Spatial Apartment", route: "/html/extra/art_practice/cgi/semi_spatial_apartment.html", category: "cgi", thumbnail: "/images/CG/semi-spatial_apartment/semi-spatial_apartment_1.png", alt: "Semi-Spatial Apartment CGI study", description: "A constructed domestic environment explored through CGI and spatial composition.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "3d-essentials", title: "3D Essentials (2020–2021)", route: "/html/extra/art_practice/cgi/essentials.html", category: "cgi", thumbnail: "/images/CG/3D ESSENTIALS (2020-2021)/3D ESSENTIALS (2020-2021) – 1.png", alt: "3D Essentials study, 2020–2021", description: "A series of CGI and 3D studies from 2020–2021.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "jewish-gift", title: "A Gift to a Jewish Fund", route: "/html/extra/art_practice/graphics.html", category: "drawing", thumbnail: "/images/Artwork/Graphics/Jewish gift/jewgift_preview.png", alt: "A Gift to a Jewish Fund drawing series", description: "Graphic and drawing work preserved in the art-practice archive.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "painting-archive", title: "Painting Studies", route: "/html/extra/art_practice/painting.html", category: "painting", thumbnail: "/images/Artwork/Painting/painting_preview.png", alt: "Painting archive preview", description: "Painting and image-based studies in the physical art-practice archive.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "mixed-technique-archive", title: "Mixed Technique", route: "/html/extra/art_practice/mixed_tech.html", category: "mixed-media", thumbnail: "/images/Artwork/Mixed Technique/mixed_technique_preview.png", alt: "Mixed technique works archive preview", description: "A group of mixed-technique works and photographic compositions.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "single-photographs", title: "Single Photographs", route: "/html/extra/art_practice/single_photos.html", category: "photography", thumbnail: "/images/Artwork/Single Photos/single_photos_preview.png", alt: "Single photographic works archive preview", description: "Individual photographic works held outside the named photo-series collections.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "autoportrait", title: "Autoportrait", route: "/html/extra/art_practice/photoseries/autoportrait.html", category: "photography", thumbnail: "/images/Photoseries/set 1 portraits/portraits_preview.png", alt: "Autoportrait photographic series", description: "A photographic set from the earlier portraits collection.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "portraits", title: "Portraits", route: "/html/extra/art_practice/photoseries/portraits.html", category: "photography", thumbnail: "/images/Photoseries/set 1 portraits/portraits_preview.png", alt: "Portraits photographic series", description: "Portrait-oriented photographic works in the archive.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "unreal", title: "Unreal", route: "/html/extra/art_practice/photoseries/unreal.html", category: "photography", thumbnail: "/images/Photoseries/set 2 unreal/unreal_preview.png", alt: "Unreal photographic series", description: "A photographic series from the earlier Unreal collection.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "installations-archive", title: "Installations", route: "/html/extra/art_practice/installations.html", category: "installation", thumbnail: "/images/Artwork/Installations/installations_preview1.png", alt: "Installation archive preview", description: "A collection of installation and object-based works in the art-practice archive.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "portraits-set", title: "Portraits (2020)", route: "/html/extra/art_practice/photoseries/portraits.html", category: "photography", thumbnail: "/images/Photoseries/set 1 portraits/portraits_preview.png", alt: "Portraits photographic series preview", description: "A seven-image photographic series from 2020, with individual titled works.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "unreal-set", title: "Unreal (2020)", route: "/html/extra/art_practice/photoseries/unreal.html", category: "photography", thumbnail: "/images/Photoseries/set 2 unreal/unreal_preview.png", alt: "Unreal photographic series preview", description: "A photographic series from 2020 with individual image studies.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "serial-experiments-lens", title: "Serial Experiments Lens", route: "/html/extra/art_practice/serial_experiments_lens.html", category: "photography", thumbnail: "/images/Serial Experiments Lens/sel preview 2.png", alt: "Serial Experiments Lens archive preview", description: "A photographic archive spanning sets and experiments from 2021 to 2023.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "serial-experiments-lens-set-one", title: "Serial Experiments Lens: Set 1", route: "/html/extra/art_practice/serial_experiments_lens/set_one.html", category: "photography", thumbnail: "/images/Serial Experiments Lens/henny.png", alt: "Serial Experiments Lens Set 1 image", description: "A 2022–2023 collection of digital photographs, collages and lens-based experiments.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "uncanny-bar", title: "Uncanny Bar", route: "/html/extra/art_practice/serial_experiments_lens/uncanny_bar.html", category: "photography", thumbnail: "/images/Serial Experiments Lens/uncanny bar/uncan (1).png", alt: "Uncanny Bar photographic series", description: "A digital photographic series made in 2023.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "concert-at-la", title: "Concert at LA", route: "/html/extra/live_events/la1.html", category: "live-event", thumbnail: "/images/Portrait/Concert/LA/IMG_9816.jpg", alt: "Concert at LA documentation", description: "Live-event documentation with audiovisual collaborators and production credits, 2023.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "no-skin", title: "No Skin", route: "/html/extra/art_practice/installations/noskin.html", category: "installation", thumbnail: "/images/Artwork/Installations/No Skin/full.png", alt: "No Skin, object work with a plastic bust and lamp, 2022", description: "Object work from 2022 combining a plastic bust, lamp and coloured paper, accompanied by a short text.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "pacansky-ballet", title: "Пацанский балет", route: "/html/extra/art_practice/photoseries/patsansky_ballet.html", category: "photography", thumbnail: "/images/Photoseries/Pacanbalet/pacanbalet_preview.png", alt: "Пацанский балет photographic series preview", description: "A 2026 photographic and visual series represented by seven images in the archive.", indexable: true, showInDirectory: false, featured: true }),
  published({ id: "orthofuture", title: "Orthofuture", route: "/html/extra/art_practice/photoseries/orthofuture.html", category: "photography", thumbnail: "/images/Photoseries/Orthofuture/orthofuture_preview.png", alt: "Orthofuture photographic series preview", description: "A nine-image photographic series in the art-practice archive.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "london-hello", title: "London Hello", route: "/html/extra/art_practice/photoseries/londonhello.html", category: "photography", thumbnail: "/images/Photoseries/London Hello/london_preview.png", alt: "London Hello photographic series preview", description: "A seven-image photographic series, accompanied by a personal caption in the archive.", indexable: true, showInDirectory: false, featured: false }),
  published({ id: "meatpacking-biennale-part-1", title: "Meatpacking Biennale: Part 1 (2022)", route: "/html/extra/performances/meatpacking_biennale.html", category: "performance", thumbnail: "/images/Performances/meatbiennale.png", alt: "Meatpacking Biennale: Part 1 documentation", description: "Documentation of Meatpacking Biennale: Part 1 (2022), a performance and exhibition record in the eli_lab archive.", indexable: true, showInDirectory: false, featured: false }),
];

export function getIndexablePublicWorks() {
  return PUBLIC_WORKS.filter((work) => work.public === true && work.publicationStatus === "published" && work.indexable === true);
}

export function getSitemapRoutes() {
  return [...PUBLIC_DIRECTORY_ROUTES.map((item) => item.route), ...getIndexablePublicWorks().map((item) => item.route)];
}
