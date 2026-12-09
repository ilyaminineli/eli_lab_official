import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { PUBLIC_WORKS } from "../data/public-works.mjs";

const root = process.cwd();
const byId = new Map(PUBLIC_WORKS.map((work) => [work.id, work]));
const read = (file) => readFile(path.join(root, file), "utf8");

test("Autoportrait uses the digital self-portrait set, not the Portraits-series preview", async () => {
  const autoportrait = byId.get("autoportrait");
  const portraits = byId.get("portraits");
  const page = await read(
    "html/extra/art_practice/photoseries/autoportrait.html",
  );

  assert.equal(
    autoportrait.thumbnail,
    "/images/Portrait/Digital/PORTRAIT2.png",
  );
  assert.equal(
    portraits.thumbnail,
    "/images/Photoseries/set 1 portraits/portraits_preview.png",
  );
  assert.notEqual(autoportrait.thumbnail, portraits.thumbnail);
  assert.ok(page.includes("../../../../images/Portrait/Digital/PORTRAIT2.png"));
  await access(path.join(root, autoportrait.thumbnail.slice(1)));
  await access(path.join(root, portraits.thumbnail.slice(1)));
});

test("Tanerlach uses the image historically selected by its own page", async () => {
  const tanerlach = byId.get("tanerlach");
  const page = await read("html/projects/audio/tanerlach.html");

  assert.equal(tanerlach.thumbnail, "/images/eli_lab/mus_albums/epaorgan.png");
  assert.match(
    page,
    /<meta property="og:image" content="https:\/\/elilab\.vercel\.app\/images\/eli_lab\/mus_albums\/epaorgan\.png"/,
  );
  assert.match(
    page,
    /src="\.\.\/\.\.\/\.\.\/images\/eli_lab\/mus_albums\/epaorgan\.png"/,
  );
  await access(path.join(root, tanerlach.thumbnail.slice(1)));
});

test("Lab Announcement 3 uses the cover linked beside its release title in the archive", async () => {
  const release = byId.get("lab-announcement-3");
  const archive = await read("html/projects/audio/tanerlach.html");

  assert.equal(release.thumbnail, "/images/eli_lab/mus_albums/laban3.png");
  const releaseIndex = archive.toLowerCase().indexOf("lab announcement 3");
  const coverIndex = archive.indexOf(
    "../../../images/eli_lab/mus_albums/laban3.png",
  );
  assert.ok(releaseIndex >= 0, "archive index should name the release");
  assert.ok(
    coverIndex > releaseIndex,
    "the release cover should follow its title",
  );
  await access(path.join(root, release.thumbnail.slice(1)));
});

test("unresolved works remain explicitly on the generic placeholder pending source media", () => {
  const expected = [
    "bogorodskoe",
    "yama-ha-oboeteiru",
    "shiawase-ga-kowai",
    "someones-voice",
  ];
  for (const id of expected) {
    assert.equal(
      byId.get(id)?.thumbnail,
      "/images/workinprogress 750x500.png",
      id,
    );
  }
  assert.notEqual(
    byId.get("lab-announcement-3")?.thumbnail,
    "/images/workinprogress 750x500.png",
  );
});

test("shared thumbnail ownership stays limited to the documented project-family and archive relationships", () => {
  const owners = new Map();
  for (const work of PUBLIC_WORKS) {
    for (const file of [work.thumbnail, work.featuredThumbnail].filter(
      Boolean,
    )) {
      const ids = owners.get(file) || [];
      ids.push(work.id);
      owners.set(file, ids);
    }
  }

  const shared = Object.fromEntries(
    [...owners.entries()]
      .filter(([, ids]) => ids.length > 1)
      .map(([file, ids]) => [file, ids.sort()]),
  );

  assert.deepEqual(shared, {
    "/images/Geztalt/geztalt_scr_2.png": ["geztalt", "geztalt-interview"],
    "/images/eli_lab/mus_albums/epaorgan.png": [
      "inorganic-structures-recycling",
      "tanerlach",
    ],
    "/images/workinprogress 750x500.png": [
      "bogorodskoe",
      "shiawase-ga-kowai",
      "someones-voice",
      "yama-ha-oboeteiru",
    ],
  });
});
