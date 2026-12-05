function normalizeName(name) {
  return (name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

function normalizeUrl(url) {
  const value = (url ?? "").trim();

  try {
    const parsed = new URL(value);

    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      // Ignore the scheme, fragment, and trailing slash, but keep the query
      // and the case of the path because they may identify different pages.
      return JSON.stringify([
        parsed.username,
        parsed.password,
        parsed.host,
        parsed.pathname.replace(/\/$/, ""),
        parsed.search,
      ]);
    }
  } catch {
    // Still allow an exact match for a relative or malformed URL.
  }

  return value;
}

export function findSimilarBookmarks(bookmark, bookmarks) {
  const name = normalizeName(bookmark.name);
  const url = normalizeUrl(bookmark.url);

  return bookmarks.filter(
    (existing) =>
      (name !== "" && name === normalizeName(existing.name)) ||
      (url !== "" && url === normalizeUrl(existing.url)),
  );
}
