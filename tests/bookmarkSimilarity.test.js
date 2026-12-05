import assert from "node:assert/strict";
import { test } from "node:test";
import { findSimilarBookmarks } from "../src/helpers/bookmarkSimilarity.js";

test("returns all matches by normalized title or URL, only once per entry", () => {
  const draft = {
    name: "  Example  Guide ",
    url: " https://example.com/Guide ",
  };
  const sameTitle = { name: "example guide", url: "https://other.example/" };
  const sameUrl = { name: "Old title", url: "http://EXAMPLE.com/Guide/#intro" };
  const both = { name: "EXAMPLE GUIDE", url: "https://example.com/Guide" };
  const unrelated = {
    name: "Different guide",
    url: "https://example.com/Other",
  };

  assert.deepEqual(
    findSimilarBookmarks(draft, [sameTitle, unrelated, sameUrl, both]),
    [sameTitle, sameUrl, both],
  );
});

test("keeps URL queries, paths, and hostnames distinct", () => {
  const draft = { url: "https://example.com/Guide?id=1" };
  const bookmarks = [
    { url: "https://example.com/Guide?id=2" },
    { url: "https://example.com/guide?id=1" },
    { url: "https://other.example/Guide?id=1" },
  ];

  assert.deepEqual(findSimilarBookmarks(draft, bookmarks), []);
});

test("ignores blank fields and supports exact matches for non-web URLs", () => {
  const blank = { name: null, url: " " };
  const mailto = { url: "mailto:bookmarks@example.com" };
  const relative = { url: "./guide" };
  const bookmarks = [blank, mailto, relative];

  assert.deepEqual(findSimilarBookmarks(blank, bookmarks), []);
  assert.deepEqual(findSimilarBookmarks({ url: mailto.url }, bookmarks), [
    mailto,
  ]);
  assert.deepEqual(findSimilarBookmarks({ url: " ./guide " }, bookmarks), [
    relative,
  ]);
});
