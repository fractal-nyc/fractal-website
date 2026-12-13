import { useState, useMemo, useCallback } from "react";
import {
  PUBLICATION_DOCUMENTS,
  type DocumentCategory,
  type LibraryMediaType,
  type PublicationDocument,
  getAllTags,
  getLibraryMediaTypes,
  getTagCounts,
} from "@/data/publications-documents";
import { PEOPLE } from "@/data/houses";

// ---------------------------------------------------------------------------
// useArchiveFilter — client-side media-type, search, and tag filtering for the Library archive
// ---------------------------------------------------------------------------

export const ALL_MEDIA_TYPES = "all" as const;
export type MediaTypeFilter = typeof ALL_MEDIA_TYPES | DocumentCategory;

export interface ArchiveFilterState {
  /** Current search query string. The Library search field is paused; this stays for re-enable. */
  query: string;
  /** Set of currently active tag slugs. */
  activeTags: Set<string>;
  /** Selected media type. `"all"` shows every document. */
  activeMediaType: MediaTypeFilter;
  /** Media types that currently appear in the archive. */
  mediaTypes: LibraryMediaType[];
  /** Filtered documents (query, media type, and tags compose). */
  filtered: PublicationDocument[];
  /** Total number of documents before filtering. */
  total: number;
  /** Whether any filter is active. */
  isFiltering: boolean;
  /** All unique tags across all documents (sorted). */
  allTags: string[];
  /** Map of tag → document count. */
  tagCounts: Map<string, number>;

  // Actions
  setQuery: (q: string) => void;
  setMediaType: (value: MediaTypeFilter) => void;
  toggleTag: (tag: string) => void;
  clearAll: () => void;
}

/** Build a lookup from person ID → person name for search matching. */
function buildAuthorNameMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const person of PEOPLE) {
    map.set(person.id, person.name.toLowerCase());
  }
  return map;
}

export function useArchiveFilter(): ArchiveFilterState {
  const [query, setQuery] = useState("");
  const [activeMediaType, setActiveMediaType] = useState<MediaTypeFilter>(ALL_MEDIA_TYPES);
  const [activeTags, setActiveTags] = useState<Set<string>>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tag = params.get("tag");
      if (tag && getAllTags().includes(tag)) return new Set([tag]);
    }
    return new Set();
  });

  const allTags = useMemo(() => getAllTags(), []);
  const tagCounts = useMemo(() => getTagCounts(), []);
  const mediaTypes = useMemo(() => getLibraryMediaTypes(), []);
  const authorNames = useMemo(() => buildAuthorNameMap(), []);

  const setMediaType = useCallback((value: MediaTypeFilter) => {
    setActiveMediaType(value);
  }, []);

  const toggleTag = useCallback((tag: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setQuery("");
    setActiveTags(new Set());
    setActiveMediaType(ALL_MEDIA_TYPES);
  }, []);

  const isFiltering =
    query.trim().length > 0 || activeTags.size > 0 || activeMediaType !== ALL_MEDIA_TYPES;

  const filtered = useMemo(() => {
    let results = PUBLICATION_DOCUMENTS;

    // Query filter: case-insensitive substring on title, author name, description
    const q = query.trim().toLowerCase();
    if (q.length > 0) {
      results = results.filter((doc) => {
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.authors.some((id) =>
            (authorNames.get(id) ?? id).includes(q),
          ) ||
          doc.description.toLowerCase().includes(q)
        );
      });
    }

    if (activeMediaType !== ALL_MEDIA_TYPES) {
      results = results.filter((doc) => doc.category === activeMediaType);
    }

    // Tag filter: OR logic — document matches if it has ANY active tag
    if (activeTags.size > 0) {
      results = results.filter((doc) =>
        doc.tags.some((t) => activeTags.has(t)),
      );
    }

    return results;
  }, [query, activeMediaType, activeTags, authorNames]);

  return {
    query,
    activeTags,
    activeMediaType,
    mediaTypes,
    filtered,
    total: PUBLICATION_DOCUMENTS.length,
    isFiltering,
    allTags,
    tagCounts,
    setQuery,
    setMediaType,
    toggleTag,
    clearAll,
  };
}
