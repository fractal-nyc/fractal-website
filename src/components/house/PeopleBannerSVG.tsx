import { PaintedRelicBanner } from "./PaintedRelicBanner";

interface PeopleBannerSVGProps {
  className?: string;
}

/**
 * People pennant. People is a section rather than a house, but its page is
 * color-flooded like one, so it carries the same baked-art pennant: deep
 * bronze fill, People-gold "gatherings" line art (rings of 3, 5, and 8
 * people), arc "people" label, and the centered Gothic "P" monogram.
 *
 * Font note: the SVG joins two existing Jacquard 24 subsets with
 * `unicode-range` (P/l/o/p from the Political Club subset, e from Events)
 * instead of embedding a fresh subset. If the label text changes, re-subset
 * as described in AGENTS.md § Common Gotchas.
 */
export function PeopleBannerSVG({ className = "" }: PeopleBannerSVGProps) {
  return (
    <PaintedRelicBanner
      src="/images/banners/people-banner.svg"
      foundationColor="var(--color-section-people-deep)"
      house="people"
      className={className}
    />
  );
}
