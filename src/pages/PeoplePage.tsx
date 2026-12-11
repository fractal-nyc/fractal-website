import type { CSSProperties } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectorHeader } from "@/components/layout/SectorHeader";
import { FadeIn } from "@/components/ui/FadeIn";
import { FractalPattern } from "@/components/ui/FractalPattern";
import { OutboundLink } from "@/components/content/OutboundLink";
import { SECTIONS } from "@/data/houses";
import {
  CONTRIBUTORS,
  contributorLinks,
  type Contributor,
} from "@/data/contributors";

// People accent — the single identity accent for this cream section.
// Mirrors Story: cream background, charcoal text, gold only as decoration
// (FractalPattern and the SectorHeader letter). FRAC-206: SVG stroke/fill
// needs a literal hex because var() does not resolve in presentation attributes.
const PEOPLE_COLOR = SECTIONS.people.accent;

const CUTIES_URL = "https://cuties.app";

function ContributorEntry({ person }: { person: Contributor }) {
  const links = contributorLinks(person);
  return (
    <li className="border-t border-foreground-faint py-5 md:py-6">
      <h3 className="text-subtitle text-foreground">{person.name}</h3>
      <p className="text-aside text-foreground-muted mt-1">{person.role}</p>
      {links.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {links.map((link) => (
            <li key={link.href}>
              <OutboundLink
                href={link.href}
                variant="inline"
                className="text-label inline-flex min-h-11 items-center"
                accessibleName={`${person.name}, ${link.label}`}
              >
                {link.label}
              </OutboundLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function PeoplePage() {
  return (
    <main
      className="relative min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background"
      style={{ "--accent": "var(--color-section-people)" } as CSSProperties}
    >
      <FractalPattern color={PEOPLE_COLOR} />
      <div className="relative z-10">
        <Navbar />
        <div className="flex flex-col items-center justify-start pt-16 md:pt-24 pb-24 md:pb-32 w-full">
          <section className="w-full max-w-5xl">
            <div className="page-gutter">
              <SectorHeader
                letter="P"
                name="People"
                color="var(--color-section-people)"
              />
              <FadeIn delay={0.1}>
                <div className="text-center">
                  <h1 className="text-display text-foreground mb-12 md:mb-16">
                    People
                  </h1>
                  <h2 className="text-title text-foreground mb-6">Contributors</h2>
                  <p className="text-body-lead text-foreground">
                    Here are some of Fractal&apos;s many contributors...
                  </p>
                </div>
              </FadeIn>
              <ul className="mx-auto mt-12 flex w-full max-w-3xl flex-col md:mt-16">
                {CONTRIBUTORS.map((person) => (
                  <ContributorEntry key={person.name} person={person} />
                ))}
              </ul>
            </div>
          </section>

          <section className="w-full max-w-3xl page-gutter mt-16 md:mt-24 text-center">
            <h2 className="text-title text-foreground mb-6">Cuties</h2>
            <p className="text-body text-foreground">
              Fractal has an opt-in directory at{" "}
              <OutboundLink
                href={CUTIES_URL}
                variant="inline"
                accessibleName="Cuties"
              >
                Cuties
              </OutboundLink>
              . If you would like to make friends, date, or find collaborators,
              this is a good place to do that.
            </p>
          </section>
        </div>
        <Footer />
      </div>
    </main>
  );
}
