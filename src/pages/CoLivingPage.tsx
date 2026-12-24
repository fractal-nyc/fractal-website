import { DISCORD_URL } from "@/data/member-links";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { useBannerAboveFooter } from "@/hooks/useBannerAboveFooter";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectorHeader } from "@/components/layout/SectorHeader";
import { FadeIn } from "@/components/ui/FadeIn";
import { FractalPattern } from "@/components/ui/FractalPattern";
import { HousingMap } from "@/components/sections/HousingMap";
import { CalloutCard } from "@/components/content/CalloutCard";
import { OutboundLink } from "@/components/content/OutboundLink";
import { SocialIcon } from "@/components/content/SocialIcon";
import { ComponentColorScope } from "@/components/content/ComponentColorScope";
import { CoLivingBannerSVG } from "@/components/house/CoLivingBannerSVG";
import { HOUSES } from "@/data/houses";

// FRAC-206/219: SVG stroke/fill needs a literal hex (var() doesn't resolve in SVG
// presentation attributes); sourced from the canonical Co-Living (neighborhood) palette.
const CO_LIVING_COLOR = HOUSES.find((h) => h.id === "neighborhood")!.palette.deep;

const FEATURED_VIDEO = {
  id: "3HCyNaxEzU0",
  title: "Fractal: An Experiment in Living (Trailer)",
  creator: "Jina Zhao",
  embedUrl: "https://www.youtube.com/embed/3HCyNaxEzU0?rel=0",
  poster: "/images/co-living/trailer-poster.webp",
  url: "https://www.youtube.com/watch?v=3HCyNaxEzU0",
} as const;

interface InstagramReelItem {
  readonly id: string;
  /** Full card title for posterAlt and Instagram link accessible names */
  readonly title: string;
  readonly handle: string;
  readonly url: string;
  readonly poster: string;
  readonly posterAlt: string;
  /** Optional local MP4 preview (muted, looping); clicking still opens Instagram. */
  readonly videoSrc?: string;
  /** When present, visible title is `titleLead` + inline link; `title` remains full phrase for a11y */
  readonly titleLead?: string;
  readonly venueLink?: { readonly label: string; readonly href: string };
}

/** Same destination as The McKibbin Lofts marker in HousingMap. */
const MERLINS_PLACE_URL = "https://merlins-place.ulyart.chatgpt.site";

const INSTAGRAM_REELS: readonly InstagramReelItem[] = [
  {
    id: "DP0736mkfO1",
    title: "Cohousing in New York",
    handle: "@gaybritishbear",
    url: "https://www.instagram.com/reel/DP0736mkfO1/",
    poster: "/images/co-living/reel-cohousing-nyc.webp",
    posterAlt: "Cohousing in New York — Instagram Reel by @gaybritishbear",
    videoSrc: "/videos/co-living/reel-cohousing-nyc.mp4",
  },
  {
    id: "DhCW1jCvBnv",
    title: "Karaoke at Merlin's Place",
    titleLead: "Karaoke at ",
    venueLink: { label: "Merlin's Place", href: MERLINS_PLACE_URL },
    handle: "@morellomunch",
    url: "https://www.instagram.com/reel/DhCW1jCvBnv/",
    poster: "/images/co-living/reel-live-band-karaoke.webp",
    posterAlt: "Karaoke at Merlin's Place — Instagram Reel by @morellomunch",
    videoSrc: "/videos/co-living/reel-live-band-karaoke.mp4",
  },
];

function ReelPreviewVideo({ src, poster }: { src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void video.play()?.catch(() => {});
        } else {
          video.pause?.();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className="h-full w-full object-cover object-center transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
    />
  );
}

export function CoLivingPage() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  useBannerAboveFooter(bannerRef);

  return (
    <main
      className="relative min-h-screen bg-house-co-living-light text-foreground selection:bg-foreground selection:text-background"
      style={{ "--accent": "var(--color-house-co-living-deep)" } as CSSProperties}
    >
      <FractalPattern color={CO_LIVING_COLOR} />
      <div className="relative z-10">
      <Navbar />
      <div
        ref={bannerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-4 sm:inset-x-8 md:inset-x-12 lg:inset-x-16 top-28 md:top-36 z-0 hidden md:flex md:justify-between"
        style={{ height: "min(72vh, 660px)" }}
      >
        <div className="pointer-events-auto h-full w-[24%] md:w-[16%] max-w-[210px]">
          <CoLivingBannerSVG />
        </div>
        <div className="pointer-events-auto h-full w-[24%] md:w-[16%] max-w-[210px]">
          <CoLivingBannerSVG />
        </div>
      </div>
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-start pt-16 md:pt-24 pb-32 md:pb-48 w-full">
        {/* Hero */}
        <section className="w-full">
          <div className="page-gutter w-full">
            <SectorHeader
              letter="CL"
              name="Fractal Co-Living"
              color="var(--color-house-co-living-deep)"
            />

            <div className="text-center max-w-4xl mx-auto">
              <FadeIn>
                <p className="text-display mb-4 md:mb-6 text-center">
                  Live Near Your Friends
                </p>
              </FadeIn>

              <FadeIn delay={0.15}>
                <p className="text-subtitle text-foreground max-w-2xl mx-auto">
                  Fractal is an extended network of friends living in shared homes
                  across NYC. Fractal homes often host FractalU classes and serve as social hubs.
                </p>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Where We Live */}
        <section className="w-full mt-16 md:mt-24">
          {/* FRAC-10: primary content tracks the Campus content column
              (max-w-7xl page-gutter frame + max-w-3xl column) so the two
              pages line up. */}
          <div className="max-w-7xl mx-auto page-gutter">
            <div className="max-w-3xl mx-auto">
              <FadeIn>
                <h2 className="text-title mb-4 md:mb-6">Where We Live</h2>
              </FadeIn>
              <FadeIn delay={0.1}>
                <div className="bg-background text-foreground border border-foreground-faint rounded-md p-3 sm:p-5 md:p-8">
                  <HousingMap />
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Life at Fractal — videos */}
        <section className="w-full mt-16 md:mt-24">
          <div className="max-w-7xl mx-auto page-gutter">
            <div className="max-w-3xl mx-auto">
              <FadeIn>
                <h2 className="text-title mb-4 md:mb-6">Life at Fractal</h2>
              </FadeIn>

              <div className="space-y-6">
                <FadeIn delay={0.1}>
                  <figure className="bg-background text-foreground border border-foreground-faint rounded-md overflow-hidden">
                    <div className="aspect-video w-full bg-foreground/5">
                      {trailerPlaying ? (
                        <iframe
                          src={`${FEATURED_VIDEO.embedUrl}&autoplay=1`}
                          title={FEATURED_VIDEO.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTrailerPlaying(true)}
                          aria-label={`Play ${FEATURED_VIDEO.title}`}
                          className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground"
                        >
                          <img
                            src={FEATURED_VIDEO.poster}
                            alt={FEATURED_VIDEO.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 flex items-center justify-center bg-foreground/15 transition-colors duration-200 group-hover:bg-foreground/25"
                          >
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground/85 text-background shadow-md transition-transform duration-200 motion-safe:group-hover:scale-105">
                              <Play size={26} fill="currentColor" strokeWidth={1.5} className="ml-0.5" />
                            </span>
                          </span>
                        </button>
                      )}
                    </div>
                    <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-5 border-t border-foreground-faint">
                      <span className="text-body text-foreground">
                        {FEATURED_VIDEO.title}
                      </span>
                      <span className="text-aside text-foreground-muted">
                        {FEATURED_VIDEO.creator}
                      </span>
                    </figcaption>
                  </figure>
                </FadeIn>

                <FadeIn delay={0.15}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {INSTAGRAM_REELS.map((reel) => (
                      <article
                        key={reel.id}
                        className="group flex flex-col bg-background text-foreground border border-foreground-faint rounded-md overflow-hidden transition-[border-color,transform,box-shadow] duration-200 hover:border-house-co-living-deep motion-safe:hover:-translate-y-0.5 hover:shadow-md focus-within:outline-none focus-within:ring-2 focus-within:ring-foreground focus-within:ring-offset-2 focus-within:ring-offset-house-co-living-light"
                      >
                        <a
                          href={reel.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Watch ${reel.title} reel preview on Instagram (opens in a new tab)`}
                          className="relative block aspect-[2/3] w-full overflow-hidden bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground"
                        >
                          {reel.videoSrc && !prefersReducedMotion ? (
                            <ReelPreviewVideo
                              src={reel.videoSrc}
                              poster={reel.poster}
                            />
                          ) : (
                            <img
                              src={reel.poster}
                              alt={reel.posterAlt}
                              loading="lazy"
                              className="h-full w-full object-cover object-center transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
                            />
                          )}
                        </a>
                        <div className="flex flex-1 flex-col justify-between gap-2 px-4 py-3.5 sm:px-5 border-t border-foreground-faint">
                          <p className="text-body text-foreground leading-snug">
                            {reel.venueLink ? (
                              <>
                                {reel.titleLead}
                                <OutboundLink
                                  href={reel.venueLink.href}
                                  variant="inline"
                                  accessibleName={reel.venueLink.label}
                                >
                                  {reel.venueLink.label}
                                </OutboundLink>
                              </>
                            ) : (
                              reel.title
                            )}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-aside text-foreground-muted">
                              {reel.handle}
                            </span>
                            <a
                              href={reel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Watch ${reel.title} on Instagram (opens in a new tab)`}
                              className="inline-flex items-center gap-1.5 text-label text-house-co-living-deep rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <SocialIcon kind="instagram" size={14} />
                              Watch
                              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </FadeIn>
              </div>
            </div>
          </div>
        </section>

        {/* Visiting NYC? callout — intentionally keeps its own narrower
            max-w-xl box (not the Campus content column); only the map + video
            sections above track Campus width. */}
        <section className="w-full mt-16 md:mt-24">
          <div className="page-gutter max-w-xl mx-auto">
            <FadeIn delay={0.1}>
              <ComponentColorScope
                colorway="co-living"
                surface="paper"
                style={{ backgroundColor: "transparent" }}
              >
              <CalloutCard label="Visiting NYC?">
                  <p>
                    Community members regularly offer sublets and short stays.
                    Fill out our{" "}
                    <OutboundLink href="https://airtable.com/appDkSh1TsmjHzacK/shrbrfFHeMTcSJ9dd" variant="inline">
                      housing interest form
                    </OutboundLink>{" "}
                    or ask in our{" "}
                    <OutboundLink href={DISCORD_URL} variant="inline">
                      Discord
                    </OutboundLink>{" "}
                    to stay at Fractal.
                  </p>
              </CalloutCard>
              </ComponentColorScope>
            </FadeIn>
          </div>
        </section>
      </div>
      {/* Mobile-only flanking pennants — bold moment before the footer.
          Desktop uses the absolute `hidden md:flex` layer above; this block is
          `flex md:hidden` and sits in normal flow. Each pennant gets an explicit
          aspect-ratio (SVG viewBox ~123:368) so `h-full w-full` on the inner
          <img> resolves without a fixed-height ancestor. */}
      <div
        aria-hidden="true"
        className="flex md:hidden items-end justify-center gap-3 px-3 pt-8 pb-12"
      >
        <div className="w-[45%] aspect-[123/368]">
          <CoLivingBannerSVG />
        </div>
        <div className="w-[45%] aspect-[123/368]">
          <CoLivingBannerSVG />
        </div>
      </div>
      <Footer />
      </div>
    </main>
  );
}
