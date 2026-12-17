import { DISCORD_URL } from "@/data/member-links";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Footer } from "@/components/layout/Footer";
import { SectorHeader } from "@/components/layout/SectorHeader";
import { OriginStory } from "@/components/sections/OriginStory";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { AsSeenIn } from "@/components/sections/AsSeenIn";
import { gallerySections } from "@/data/storyPhotos";
import { FadeIn } from "@/components/ui/FadeIn";
import { CalloutCard } from "@/components/content/CalloutCard";
import { OutboundLink } from "@/components/content/OutboundLink";
import { ComponentColorScope } from "@/components/content/ComponentColorScope";
import { SECTIONS } from "@/data/houses";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useEffect } from "react";
import { Link } from "wouter";

// Story's single gold identity accent matches the octahedron Story face. Used
// only as the SectorHeader letter/label tint.
const STORY_COLOR = SECTIONS.story.accent;

// The People accent marks this invitation into the Fractal community. The
// operator approved this small gold-on-cream label as a deliberate decorative
// contrast exception; body copy and controls retain accessible charcoal.
const PEOPLE_COLOR = SECTIONS.people.accent;

const IAN_CHAT_URL =
  "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ0ektkyvH1NQIxPdiKXPASm0WqwG7ee6QKJCDPIarnT5mS_WvLqDLaBb8Pk_va_YlVRXz6DRwnb";

export function Home() {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = prefersReducedMotion ? "auto" : "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, [prefersReducedMotion]);

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background">
      <Navbar />
      <Hero />

      {/* Story — merged in from the retired /story page. `id="story"` is the
          scroll target for the hero's mobile "Explore our Story" arrow (FRAC-3);
          scroll-mt keeps the fixed header from covering the heading on landing. */}
      <section
        id="story"
        className="relative flex flex-col items-center justify-start pt-16 md:pt-24 scroll-mt-24"
      >
        {/* Flanking favicon diamonds — decorative brand framing that mirrors the
            house-banner flanking pattern: an absolute, pointer-events-none layer
            pinned to the page edges so it never constrains the heading's width.
            Desktop-only; on mobile the heading stays full-bleed. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 sm:inset-x-8 md:inset-x-12 lg:inset-x-16 top-36 md:top-52 z-0 hidden md:flex items-center justify-between"
          style={{ height: "min(46vh, 380px)" }}
        >
          <img src="/favicon.svg" alt="" className="w-[16%] lg:w-[14%] max-w-[260px] h-auto" />
          <img src="/favicon.svg" alt="" className="w-[16%] lg:w-[14%] max-w-[260px] h-auto" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto page-gutter w-full">
          <SectorHeader letter="S" name="Story" color={STORY_COLOR} />
          <FadeIn>
            <p className="text-display mb-12 text-center break-words">
              From a Single Apartment to a Neighborhood Campus
            </p>
          </FadeIn>
        </div>
      </section>

      <OriginStory />

      <PhotoGallery sections={gallerySections} />

      <AsSeenIn />

      {/* Curious about Fractal? — Discord + one-on-one chat with Ian. Framed to
          match the Visit page callouts: Story-gold border token + grey
          Mandelbrot corner accents on a plain background surface. */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-2xl mx-auto page-gutter">
          <FadeIn>
            <ComponentColorScope
              colorway="story"
              surface="paper"
              style={{ backgroundColor: "transparent" }}
            >
            <CalloutCard
              label={<span style={{ color: PEOPLE_COLOR }}>Curious about Fractal?</span>}
              surface="tint"
            >
              <p className="text-foreground/85">
                Join our{" "}
                <OutboundLink href={DISCORD_URL} variant="inline">
                  Discord
                </OutboundLink>{" "}
                and say hi. Or if you prefer a one-on-one conversation,{" "}
                <OutboundLink href={IAN_CHAT_URL} variant="inline">
                  schedule a virtual chat with Ian
                </OutboundLink>
                .
              </p>
            </CalloutCard>
            </ComponentColorScope>
          </FadeIn>
          <Link
            href="/impact"
            className="text-label mx-auto mt-5 flex min-h-11 w-fit items-center text-foreground-muted underline decoration-foreground/40 underline-offset-4 hover:text-foreground hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Impact dashboard
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
