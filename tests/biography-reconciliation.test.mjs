import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const documentPath = path.join(
  root,
  "docs",
  "BIOGRAPHY_SOURCE_RECONCILIATION.md",
);

test("biography reconciliation keeps every cited tracked page and archive source resolvable", async () => {
  const source = await readFile(documentPath, "utf8");
  const references = [
    ...source.matchAll(/`((?:html\/|docs\/)[^`]+|ARCHIVE_INVENTORY\.md)`/g),
  ].map((match) => match[1]);
  const uniqueReferences = [...new Set(references)];

  assert.ok(
    uniqueReferences.length >= 10,
    "reconciliation should cite the underlying site pages",
  );
  for (const reference of uniqueReferences) {
    await assert.doesNotReject(
      () => access(path.resolve(root, reference)),
      undefined,
      "source reference must continue to exist: " + reference,
    );
  }

  assert.match(source, /Cross-source page review/);
  assert.match(source, /Reconciliation decisions/);
  assert.match(source, /not independent proof/);
  assert.match(source, /Merry's duration conflicts/);
});
