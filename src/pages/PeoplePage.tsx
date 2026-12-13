import type { CSSProperties } from "react";
import { useRef } from "react";
import { Link } from "wouter";
import { useBannerAboveFooter } from "@/hooks/useBannerAboveFooter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectorHeader } from "@/components/layout/SectorHeader";
import { FadeIn } from "@/components/ui/FadeIn";
import { FractalPattern } from "@/components/ui/FractalPattern";
import { CalloutCard } from "@/components/content/CalloutCard";
import { OutboundLink } from "@/components/content/OutboundLink";
import { SocialIcon } from "@/components/content/SocialIcon";
import { PeopleBannerSVG } from "@/components/house/PeopleBannerSVG";
import { SECTIONS } from "@/data/houses";
import {
  CONTRIBUTORS,
  contributorInitials,
  contributorLinks,
  contributorRoleParts,
  type Contributor,
} from "@/data/contributors";

// People is flooded with its gold accent, like a house page: gold surface,
// charcoal text, deep bronze for the SectorHeader, pattern, and pennants.
// FRAC-206: SVG stroke/fill needs a literal hex because var() does not resolve
// in presentation attributes.
const PEOPLE_DEEP = SECTIONS.people.deep;

const CUTIES_URL = "https://cuties.app/community/fractal/directory";

const NOTE_LINK_CLASS =
  "rounded-sm font-sans underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--component-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Round face photo beside a contributor, or their initials when we have no
 * photo. Decorative: the name sits right next to it, so it is hidden from
 * assistive tech. Photos are 144px squares shown at 48px.
 */
function ContributorPortrait({ person }: { person: Contributor }) {
  const frame =
    "size-12 shrink-0 rounded-full border border-foreground/25 bg-foreground/10";
  if (person.photo) {
    return (
      <img
        src={person.photo}
        alt=""
        width={48}
        height={48}
        loading="lazy"
        decoding="async"
        className={`${frame} object-cover`}
        data-contributor-photo
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${frame} flex items-center justify-center font-mono text-sm tracking-[0.08em] text-foreground/80`}
      data-contributor-initials
    >
      {contributorInitials(person.name)}
    </span>
  );
}

/**
 * One contributor as a compact index entry: portrait on the left, then name
 * with logo links on the first line and role beneath. Sized so a screenful
 * shows many people at once.
 */
function ContributorEntry({ person }: { person: Contributor }) {
  const links = contributorLinks(person);
  return (
    <li
      className="flex min-w-0 items-center gap-3 border-b border-foreground/20 py-2"
      data-contributor
    >
      <ContributorPortrait person={person} />
      <div className="min-w-0 flex-1">
      {/* `ml-auto` on the icons keeps them from wrapping and widens the page
          at 200% text on a phone. Let the name and the logo row wrap inside
          the column instead. */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <h3 className="min-w-0 text-lg leading-7 tracking-[0.02em] text-foreground [overflow-wrap:anywhere]">
          {person.name}
        </h3>
        {links.length > 0 && (
          <ul className="flex max-w-full flex-wrap items-center">
            {links.map((link) => (
              <li key={link.href} className="flex">
                <OutboundLink
                  href={link.href}
                  variant="inline"
                  title={link.label}
                  accessibleName={`${person.name}, ${link.label}`}
                  className="inline-flex size-8 items-center justify-center no-underline opacity-80 hover:opacity-100 focus-visible:opacity-100 motion-safe:transition-opacity"
                >
                  <SocialIcon kind={link.kind} />
                </OutboundLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="font-sans text-sm italic leading-snug text-foreground/80 [overflow-wrap:anywhere]">
        {contributorRoleParts(person.role).map((part, index) =>
          part.href ? (
            <OutboundLink key={index} href={part.href} variant="inline">
              {part.text}
            </OutboundLink>
          ) : (
            part.text
          ),
        )}
      </p>
      </div>
    </li>
  );
}

export function PeoplePage() {
  const bannerRef = useRef<HTMLDivElement>(null);
  useBannerAboveFooter(bannerRef);

  return (
    <main
      className="relative min-h-screen bg-section-people text-foreground selection:bg-foreground selection:text-background"
      style={
        {
          "--accent": "var(--color-section-people-deep)",
          "--component-focus": "var(--color-foreground)",
        } as CSSProperties
      }
    >
      <FractalPattern color={PEOPLE_DEEP} />
      <div className="relative z-10">
        <Navbar />
        {/* Flanking pennants, pinned while the list scrolls — decorative only.
            Shown from `lg` up, where the centered column (capped per breakpoint
            below) leaves clear room on both sides. */}
        <div
          ref={bannerRef}
          aria-hidden="true"
          data-pinned-pennants
          className="pointer-events-none fixed inset-x-4 sm:inset-x-8 md:inset-x-12 lg:inset-x-16 top-28 lg:top-36 z-0 hidden lg:flex justify-between"
          style={{ height: "min(72vh, 660px)" }}
        >
          <div className="pointer-events-auto h-full w-[24%] md:w-[16%] max-w-[210px]">
            <PeopleBannerSVG />
          </div>
          <div className="pointer-events-auto h-full w-[24%] md:w-[16%] max-w-[210px]">
            <PeopleBannerSVG />
          </div>
        </div>
        <div className="relative z-10 flex w-full flex-col items-center justify-start pt-16 pb-16 md:pt-24 md:pb-24">
          {/* Column width steps with the breakpoint so it never runs under the
              fixed pennants. Each entry needs room for a portrait plus the
              name and logos, so the list is 2 columns at `md` and from `xl`,
              and 1 column on phones and at `lg`, where the pennants squeeze
              the column to 34rem. */}
          <section className="page-gutter w-full">
            <div className="mx-auto w-full max-w-2xl lg:max-w-[34rem] xl:max-w-2xl 2xl:max-w-4xl">
            <SectorHeader
              letter="P"
              name="People"
              color="var(--color-section-people-deep)"
            />
            <FadeIn delay={0.1}>
              <div className="text-center">
                {/* The SectorHeader's "P / People" already names the page
                    visually; the h1 stays for the document outline only. */}
                <h1 className="sr-only">People</h1>
                <h2 className="text-title text-foreground mb-3">Contributors</h2>
                <p className="text-body-lead text-foreground">
                  Here are some of Fractal&apos;s contributors...
                </p>
              </div>
            </FadeIn>
            <ul
              className="mt-8 grid grid-cols-1 gap-x-8 border-t border-foreground/20 md:mt-10 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
              data-contributor-list
            >
              {CONTRIBUTORS.map((person) => (
                <ContributorEntry key={person.name} person={person} />
              ))}
            </ul>
            <CalloutCard className="mt-10 md:mt-12">
              <p data-contributor-note>
                If you are a Fractal contributor and want to be added to the list,{" "}
                <Link href="/people/add" className={NOTE_LINK_CLASS}>fill out this form</Link>{". There are literally hundreds of you, so we just started by having an AI agent gather the most legible contributors — instructors, and hosts with >10 events."}
              </p>
            </CalloutCard>
            </div>
          </section>

          <section className="page-gutter mt-14 w-full text-center md:mt-20">
            <div className="mx-auto w-full max-w-2xl lg:max-w-[34rem] xl:max-w-2xl">
            <h2 className="text-title text-foreground mb-4">Cuties</h2>
            <p className="text-body text-foreground">
              Fractal has an opt-in directory on{" "}
              <OutboundLink href={CUTIES_URL} variant="inline" accessibleName="Cuties">Cuties</OutboundLink>{". If you would like to make friends, date, or find collaborators, "}<OutboundLink href={CUTIES_URL} variant="inline" accessibleName="Cuties">Cuties</OutboundLink>{" is a good place to do that."}
            </p>
            </div>
          </section>
        </div>
        {/* Mobile-only flanking pennants — bold moment before the footer.
            Desktop uses the fixed `hidden lg:flex` layer above; this block is
            `flex lg:hidden` and sits in normal flow. Each pennant gets an
            explicit aspect-ratio (SVG viewBox ~123:368) so `h-full w-full` on
            the inner <img> resolves without a fixed-height ancestor. */}
        <div
          aria-hidden="true"
          className="flex lg:hidden items-end justify-center gap-3 px-3 pt-8 pb-12"
        >
          <div className="w-[45%] max-w-[210px] aspect-[123/368]">
            <PeopleBannerSVG />
          </div>
          <div className="w-[45%] max-w-[210px] aspect-[123/368]">
            <PeopleBannerSVG />
          </div>
        </div>
        <Footer />
      </div>
    </main>
  );
}
