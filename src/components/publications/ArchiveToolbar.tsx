import { FilterBar } from "@/components/content/FilterGroup";
import { ComponentColorScope } from "@/components/content/ComponentColorScope";
import { TagFilter } from "./TagFilter";
import {
  ALL_MEDIA_TYPES,
  type ArchiveFilterState,
  type MediaTypeFilter,
} from "@/hooks/use-archive-filter";

// ---------------------------------------------------------------------------
// ArchiveToolbar — composite: media-type filters + tags + result count + clear
//
// The archive search field is paused until the Library has more media.
// The implementation stays here, commented out, so it can be restored
// without rebuilding the field. To bring it back:
//   1. Uncomment the ArchiveSearch import.
//   2. Uncomment the <ArchiveSearch> element below.
//   3. Bind it to filter.query / filter.setQuery (both still live on the hook).
// ---------------------------------------------------------------------------

// import { ArchiveSearch } from "./ArchiveSearch";

interface ArchiveToolbarProps {
  filter: ArchiveFilterState;
  /** When false, the tag chip row is hidden; media-type filters + result count still render. */
  showTags?: boolean;
}

export function ArchiveToolbar({ filter, showTags = true }: ArchiveToolbarProps) {
  const {
    activeTags,
    activeMediaType,
    mediaTypes,
    filtered,
    total,
    isFiltering,
    allTags,
    tagCounts,
    setMediaType,
    toggleTag,
    clearAll,
  } = filter;

  const chooseMediaType = (value: string | string[]) => {
    if (typeof value !== "string") return;
    const known = mediaTypes.some((type) => type.value === value);
    if (value === ALL_MEDIA_TYPES || known) setMediaType(value as MediaTypeFilter);
  };

  return (
    <div className="space-y-4 mb-8 md:mb-10">
      {/*
        Search is paused until the Library has more media.
        <ArchiveSearch value={query} onChange={setQuery} />
      */}

      <ComponentColorScope
        colorway="library"
        surface="paper"
        style={{ backgroundColor: "transparent" }}
      >
        <FilterBar
          id="library-media-type-filter"
          label="Filter by media type"
          options={[
            { value: ALL_MEDIA_TYPES, label: "All" },
            ...mediaTypes.map((type) => ({ value: type.value, label: type.label })),
          ]}
          selected={activeMediaType}
          onChange={chooseMediaType}
          resultCount={isFiltering ? filtered.length : total}
          resultNoun="document"
        />
      </ComponentColorScope>

      {/* Tag chips */}
      {showTags && (
        <TagFilter
          tags={allTags}
          tagCounts={tagCounts}
          activeTags={activeTags}
          onToggle={toggleTag}
        />
      )}

      {/* Result count + clear button — only shown when filtering */}
      {isFiltering && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-label text-foreground-muted font-light">
            Showing{" "}
            <span className="font-medium text-foreground">
              {filtered.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-foreground">{total}</span>{" "}
            {total === 1 ? "document" : "documents"}
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="
              text-label
              text-foreground-muted hover:text-foreground
              underline underline-offset-2
              transition-colors duration-150
              focus:outline-none focus:ring-2 focus:ring-house-library-deep/40 focus:rounded
            "
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
