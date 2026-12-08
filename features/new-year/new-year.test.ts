import assert from "node:assert/strict";
import test from "node:test";
import { createNewYearDefaults } from "./defaults";
import { resolveNewYearContent } from "./content";
import {
  assertPublishable,
  mediaUrl,
  parseNewYearContent,
  parseRevision,
  SeasonalInputError,
} from "./validation";

test("PDF tariffs preserve different cast prices and do not invent the ambiguous January period", () => {
  const content = createNewYearDefaults();
  assert.deepEqual(
    content.priceRows.find((r) => r.id === "dec-31-night")?.one,
    [22000, 25000, 28000],
  );
  assert.deepEqual(
    content.priceRows.find((r) => r.id === "dec-31-night")?.two,
    [29000, 32000, 35000],
  );
  assert.equal(content.priceRows.length, 9);
  assert.ok(
    content.priceRows.every(
      (r) => r.group !== "Январь 2026" && r.label !== "03.12–07.01",
    ),
  );
  assert.deepEqual(parseNewYearContent(content), content);
});

test("catalog binding uses active Cyrillic names, with independent fallback photos when missing", () => {
  const content = createNewYearDefaults([
    {
      id: 1,
      name: "Олаф / Холодное сердце",
      active: false,
      imageUrl: "/api/uploads/old.jpg",
    },
    {
      id: 2,
      name: "Олаф / Холодное сердце",
      active: true,
      imageUrl: "/uploads/live.jpg",
    },
    { id: 3, name: "Эльза 1 / Холодное сердце", active: true, imageUrl: null },
  ]);
  assert.equal(content.characters.find((c) => c.id === "olaf")?.animatorId, 2);
  assert.equal(content.characters.find((c) => c.id === "elsa")?.animatorId, 3);
  assert.equal(
    content.characters.find((c) => c.id === "grinch")?.animatorId,
    null,
  );
  const resolved = resolveNewYearContent(content, [
    { id: 2, name: "Олаф", active: true, imageUrl: "/uploads/live.jpg" },
    { id: 3, name: "Эльза", active: false, imageUrl: null },
  ]);
  assert.equal(
    resolved.characters.find((c) => c.id === "olaf")?.imageUrl,
    "/api/uploads/live.jpg",
  );
  assert.ok(
    !resolved.characters.some((c) => c.id === "elsa"),
    "hidden catalog entries must not reappear from the PDF fallback",
  );
  assert.ok(
    !resolveNewYearContent(content, []).characters.some((c) => c.id === "olaf"),
    "deleted catalog entries stay hidden",
  );
  assert.equal(
    content.characters.find((c) => c.id === "olaf")?.imageUrl,
    "/new-year-2027/snowman.webp",
    "resolution must not mutate saved content",
  );
});

test("hidden rows and cards are omitted without resurrecting default content", () => {
  const content = createNewYearDefaults();
  content.programs[0].active = false;
  content.costumes = [];
  content.priceRows[0].active = false;
  content.gallery = [];
  const resolved = resolveNewYearContent(content, []);
  assert.equal(resolved.programs.length, 2);
  assert.equal(resolved.costumes.length, 0);
  assert.equal(resolved.priceRows.length, 8);
  assert.equal(resolved.gallery.length, 0);
});

test("invalid prices, duplicate IDs, malformed flags and media protocols are rejected", () => {
  for (const url of [
    "javascript:alert(1)",
    "//example.com/photo.jpg",
    "https://example.com/photo.jpg",
    "/api/uploads/../a.jpg",
    "/api/uploads/%2e%2e/a.jpg",
    "data:image/png;base64,abc",
  ])
    assert.throws(() => mediaUrl(url), SeasonalInputError);
  assert.equal(mediaUrl("/uploads/new.jpg"), "/api/uploads/new.jpg");
  for (const invalid of [-1, 1.5, NaN, "0", null])
    assert.throws(() => parseRevision(invalid), SeasonalInputError);
  for (const alter of [
    (c: ReturnType<typeof createNewYearDefaults>) => {
      c.priceRows[0].one[0] = -1;
    },
    (c: ReturnType<typeof createNewYearDefaults>) => {
      c.priceRows[0].two[1] = 2.5;
    },
    (c: ReturnType<typeof createNewYearDefaults>) => {
      c.programs.push(c.programs[0]);
    },
    (c: ReturnType<typeof createNewYearDefaults>) => {
      c.heroTitle = " ";
    },
  ]) {
    const content = createNewYearDefaults();
    alter(content);
    assert.throws(() => parseNewYearContent(content), SeasonalInputError);
  }
  const empty = createNewYearDefaults();
  empty.programs = [];
  assert.doesNotThrow(
    () => parseNewYearContent(empty),
    "an incomplete disabled draft may be saved",
  );
  assert.throws(() => assertPublishable(empty), SeasonalInputError);
});
