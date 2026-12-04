// Patches a React Query cache entry that may be either a plain array (useQuery)
// or an infinite-query page structure (useInfiniteQuery), applying `updater`
// to the list of records in both cases.
// Inserts a record at the top of a cache entry that may be a plain array
// (useQuery) or an infinite-query page structure (useInfiniteQuery). Only the
// first page is touched so a new record never shows up twice.
export const prependToList = (old, item) => {
  if (Array.isArray(old)) return [item, ...old];
  if (old && Array.isArray(old.pages) && old.pages.length > 0) {
    const [first, ...rest] = old.pages;
    const page = Array.isArray(first)
      ? [item, ...first]
      : { ...first, items: [item, ...(first.items || [])] };
    return { ...old, pages: [page, ...rest] };
  }
  return old;
};

export const patchList = (old, updater) => {
  if (Array.isArray(old)) return updater(old);
  if (old && Array.isArray(old.pages)) {
    return {
      ...old,
      pages: old.pages.map((page) => {
        if (Array.isArray(page)) return updater(page);
        return { ...page, items: updater(page.items || []) };
      }),
    };
  }
  return old;
};