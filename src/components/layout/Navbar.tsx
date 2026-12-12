import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { HOUSES, NAVBAR_HIDDEN_ROUTES, SECTIONS } from "@/data/houses";
import { EDUCATION_ACCELERATOR } from "@/data/education";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { setHeroNavHover, useHeroNavHover } from "@/hooks/useHeroNavHover";

// FRAC-24: Per-link colors derive from the canonical House palette where a
// House exists. Non-house links read from the SECTIONS record instead. House
// links expose their `.light` and `.deep` palette tokens. The shared nav rule
// defaults to `.deep` for contrast, with explicit per-link exceptions encoded
// by `defaultTone` when a section's design calls for `.light` at rest.
// (Story used to be a link too, but it folded into Home in the content port.)
function houseColor(route: string, prefer: "light" | "deep" = "light"): string {
  const palette = HOUSES.find((h) => h.route === route)?.palette;
  return palette ? palette[prefer] : "#000";
}

interface SectionLink {
  name: string;
  href: string;
  color: string;
  // FRAC-13: the house `.deep` shade, used for the higher-contrast nav-link
  // default unless a section explicitly sets `defaultTone` to `light`.
  colorDeep: string;
  defaultTone?: "light" | "deep";
  external?: boolean;
}

const sectionLinks: SectionLink[] = [
  { name: "Campus",         href: "/campus",            color: houseColor("/campus"),                    colorDeep: houseColor("/campus", "deep") },
  { name: "Co-Living",      href: "/co-living",         color: houseColor("/co-living"),                 colorDeep: houseColor("/co-living", "deep") },
  { name: "Education",      href: "/education",         color: houseColor("/education"),                 colorDeep: houseColor("/education", "deep"), defaultTone: "light" },
  { name: "Events",         href: "/events",            color: houseColor("/events"),                    colorDeep: houseColor("/events", "deep") },
  { name: "Political Club", href: "/political-club",    color: houseColor("/political-club", "deep"),    colorDeep: houseColor("/political-club", "deep") },
  { name: "Library",        href: "/library",           color: houseColor("/library"),                   colorDeep: houseColor("/library", "deep") },
  { name: "People",         href: "/people",            color: SECTIONS.people.accent,                   colorDeep: SECTIONS.people.accent },
];

function SectionAnchor({
  link,
  className,
  style,
  children,
  // FRAC-14: hover/focus handlers forwarded so NavLink can bridge to the hero.
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
}: {
  link: SectionLink;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  const handlers = { onMouseEnter, onMouseLeave, onFocus, onBlur };
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className} style={style} {...handlers}>
        {children}
      </a>
    );
  }
  if (link.href.startsWith("#")) {
    return (
      <a href={link.href} className={className} style={style} {...handlers}>
        {children}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} style={style} {...handlers}>
      {children}
    </Link>
  );
}

// FRAC-32: Hide routes from the header nav variants by deriving from the House
// data model (`hideFromNavbar`). Non-house section links (e.g. "People", which
// has a route but no House entry) are omitted from those headers via the
// explicit set below. People is still listed in the hamburger overlay.
// To restore a house, flip its `hideFromNavbar` flag in src/data/houses.ts.
// To restore a non-house link in the header, remove its href from EXTRA_HIDDEN_HREFS.
const EXTRA_HIDDEN_HREFS = new Set<string>(["/people"]);
const visibleSectionLinks = sectionLinks.filter(
  (link) =>
    !NAVBAR_HIDDEN_ROUTES.has(link.href) && !EXTRA_HIDDEN_HREFS.has(link.href),
);

// Accelerator belongs to Education and is available in the full home header
// and every overlay menu; compact inner-page headers stay unchanged.
const acceleratorSectionLink: SectionLink = {
  name: "AI Accelerator",
  href: EDUCATION_ACCELERATOR.url,
  color: houseColor("/education"),
  colorDeep: houseColor("/education", "deep"),
  defaultTone: "light",
  external: true,
};
const homeSectionLinks = [...visibleSectionLinks, acceleratorSectionLink];

// People stays out of the desktop home header and the inner-page link row.
// The hamburger overlay is the one nav list that includes it, directly after Events.
const peopleSectionLink = sectionLinks.find((link) => link.href === "/people");
if (!peopleSectionLink) {
  throw new Error("People section link is missing from sectionLinks");
}
const eventsIndex = homeSectionLinks.findIndex((link) => link.href === "/events");
const peopleInsertAt = eventsIndex === -1 ? homeSectionLinks.length : eventsIndex + 1;
const overlaySectionLinks = [
  ...homeSectionLinks.slice(0, peopleInsertAt),
  peopleSectionLink,
  ...homeSectionLinks.slice(peopleInsertAt),
];

// Inner-page navbar hides all remaining section links. The home page navbar
// exposes the visible sections. The overlay menu lists those plus People.
const innerPageHiddenLinks = new Set([
  "Campus",
  "Co-Living",
  "Education",
  "Events",
  "Political Club",
  "Library",
  "People",
]);
const innerPageSectionLinks = visibleSectionLinks.filter(
  (link) => !innerPageHiddenLinks.has(link.name)
);

const LEFT_TEXT =
  "In 2021, our small group of friends decided to live, learn, & build together. It started as just a single apartment with weekly dinners where people gave 5-minute talks & grew into A neighborhood & campus. now we are building A GOLDEN AGE PROTOCOL.";

const RIGHT_TEXT =
  "we believe small groups who share context deeply can move dramatically faster than individuals working alone, so We embrace experimentation, joyful cyborgism & fun-first collaboration to solve problems together with friends.";

function NavLink(link: SectionLink) {
  const { name, color, colorDeep } = link;
  // FRAC-14: reverse-direction highlight — when the matching octahedron node is
  // hovered on the model, the bridge publishes its route and this link lights up
  // with the same treatment as a real hover (via .nav-link.is-active).
  const isActive = useHeroNavHover()?.route === link.href;
  // Render each word's leading cap in Jacquard 24 (38px) and the remainder in
  // light serif (22px). Multi-word labels like "Political Club" therefore get a
  // Jacquard cap on every word's first letter; single-word labels are unchanged.
  const words = name.split(" ");
  return (
    <SectionAnchor
      link={link}
      // FRAC-13: .nav-link uses the section's semantic default tone and shifts
      // to `.light` on hover/focus/active/highlight. The spans inherit `color`
      // from the anchor's token variables.
      className={`nav-link whitespace-nowrap${isActive ? " is-active" : ""}`}
      style={{
        "--nav-c": color,
        "--nav-c-deep": colorDeep,
        "--nav-c-default": link.defaultTone === "light" ? color : colorDeep,
      } as React.CSSProperties}
      // FRAC-14: publish this link's route to the hero octahedron so the matching
      // vertex node glows and rotates to the front while the link is hovered or
      // keyboard-focused. Cleared on leave/blur so the octant resumes auto-spin.
      onMouseEnter={() => setHeroNavHover(link.href)}
      onMouseLeave={() => setHeroNavHover(null)}
      onFocus={() => setHeroNavHover(link.href)}
      onBlur={() => setHeroNavHover(null)}
    >
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <span
              className="font-serif"
              style={{
                fontSize: "22px",
                lineHeight: 1,
                textTransform: "none",
                fontStyle: "normal",
                fontWeight: 300,
              }}
            >
              {"\u00A0"}
            </span>
          )}
          <span
            style={{
              fontFamily: "'Jacquard 24', system-ui",
              fontSize: "38px",
              lineHeight: 1,
            }}
          >
            {word[0]}
          </span>
          <span
            className="font-serif"
            style={{
              fontSize: "22px",
              lineHeight: 1,
              textTransform: "none",
              fontStyle: "normal",
              fontWeight: 300,
            }}
          >
            {word.slice(1)}
          </span>
        </Fragment>
      ))}
      {link.external && <ArrowUpRight aria-hidden="true" className="inline-block ml-1 align-baseline" size={18} />}
    </SectionAnchor>
  );
}

export function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  const [hasScrolledPast, setHasScrolledPast] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [location, setLocation] = useLocation();
  const isHome = location === "/" || location === "";
  const prefersReducedMotion = usePrefersReducedMotion();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() || 0;
    if (latest > previous && latest > 150) {
      setHidden(true);
      setHasScrolledPast(true);
    } else {
      setHidden(false);
    }
    if (latest < 10) {
      setHasScrolledPast(false);
    }

  });

  const leftLinks = homeSectionLinks.slice(0, 3);
  const rightLinks = homeSectionLinks.slice(3);

  const showFull = isHome && !hasScrolledPast;

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    // The wordmark changes height across routes, breakpoints, and font loads.
    // Height stays valid even while hide-on-scroll translates the header.
    const measure = () => setHeaderHeight(header.getBoundingClientRect().height);
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(header);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isHome, showFull]);

  return (
    <>
      {/* Home stays clear over the hero. Other pages take the page surface:
          a transparent bar lets "Member Guide" show through the wordmark
          while it scrolls, before hide-on-scroll starts at 150px. */}
      <motion.header
        ref={headerRef}
        variants={{
          visible: { y: 0 },
          hidden: { y: "-100%" },
        }}
        animate={hidden && !mobileMenuOpen ? "hidden" : "visible"}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.4, ease: [0.25, 1, 0.5, 1] }
        }
        className={`site-navbar fixed top-0 left-0 right-0 z-50 ${isHome ? "bg-transparent" : "bg-inherit"}`}
        data-site-navbar
      >
        {showFull ? (
          <>
            {/* Full desktop navbar — shown at >= 1024px (lg). The 3-col grid
                cannot fit smaller widths without overflow, so tablets get the
                mobile layout below until lg. */}
            <div className="relative py-5 max-lg:hidden page-gutter">
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-6">
                <div className="flex flex-col gap-2 min-w-0">
                  <p className="font-mono text-[13px] leading-[18px] font-normal uppercase text-justify">
                    {LEFT_TEXT}
                  </p>
                  <nav className="flex items-baseline justify-between">
                    {leftLinks.map((link) => (
                      <NavLink key={link.name} {...link} />
                    ))}
                  </nav>
                </div>

                <Link href="/" className="text-center leading-[1.1] tracking-tighter min-w-0">
                  <span
                    className="block"
                    style={{ fontFamily: "'Jacquard 24', system-ui", fontSize: "clamp(42px, 8vw, 82px)" }}
                  >
                    Fractal
                  </span>
                  <span
                    className="font-serif block italic"
                    style={{ fontSize: "clamp(27px, 5vw, 48px)", textTransform: "none", fontWeight: 100 }}
                  >
                    Collective
                  </span>
                </Link>

                <div className="flex flex-col gap-2 min-w-0">
                  <p className="font-mono text-[13px] leading-[18px] font-normal uppercase text-justify">
                    {RIGHT_TEXT}
                  </p>
                  <nav className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2">
                    {rightLinks.map((link) => (
                      <NavLink key={link.name} {...link} />
                    ))}
                  </nav>
                </div>
              </div>
            </div>

            {/* Home mobile + tablet header — shown at < 1024px (lg).
                FRAC-21 gives the signature wordmark more presence and uses a
                concise descriptor to make the previously empty header zone
                intentional. The wordmark itself remains one line; the
                descriptor is supporting chrome beneath it. Navigation stays in
                the overlay menu, while the octant remains a parallel interactive
                nav. The desktop three-column header is unchanged. */}
            <div
              className="lg:hidden flex items-start justify-between gap-2 page-gutter pt-5 pb-3"
              data-home-mobile-header
            >
              <Link
                href="/"
                className="flex min-w-0 flex-col gap-1 tracking-tighter leading-none"
                data-home-mobile-masthead
              >
                <span className="flex items-baseline gap-1.5 whitespace-nowrap" data-home-mobile-wordmark>
                  <span
                    className="text-[clamp(32px,10.5vw,50px)]"
                    style={{ fontFamily: "'Jacquard 24', system-ui" }}
                  >
                    Fractal
                  </span>
                  <span
                    className="font-serif italic text-[clamp(19px,6.25vw,31px)]"
                    style={{ textTransform: "none", fontWeight: 100 }}
                  >
                    Collective
                  </span>
                </span>
                <span
                  className="font-mono text-[clamp(8px,2.5vw,11px)] font-medium uppercase leading-tight tracking-[0.12em] whitespace-nowrap text-foreground/70"
                  data-home-mobile-descriptor
                >
                  A neighborhood campus in NYC
                </span>
              </Link>
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="z-50 relative cursor-pointer transition-opacity duration-200 hover:opacity-70 active:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md flex items-center justify-center p-2 -mr-2 shrink-0 min-h-11 min-w-11"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
              </button>
            </div>
          </>
        ) : !isHome ? (
          /* Inner page branded header — scaled-down hero treatment */
          <>
            {/* Desktop inner page header */}
            <div className="max-lg:hidden py-4 page-gutter">
              <div className="flex items-end justify-between">
                <Link href="/" className="text-center leading-[1.1] tracking-tighter">
                  <span
                    className="block"
                    style={{ fontFamily: "'Jacquard 24', system-ui", fontSize: "clamp(28px, 5.5vw, 50px)" }}
                  >
                    Fractal
                  </span>
                  <span
                    className="font-serif block italic"
                    style={{ fontSize: "clamp(16px, 3.22vw, 29px)", textTransform: "none", fontWeight: 100 }}
                  >
                    Collective
                  </span>
                </Link>
                <nav className="flex items-baseline gap-5">
                  {innerPageSectionLinks.map((link) => (
                    <SectionAnchor
                      key={link.name}
                      link={link}
                      // FRAC-13: same nav-link affordance as the home navbar so
                      // inner-page links read as links too.
                      className="nav-link font-serif"
                      style={{
                        fontSize: "18px",
                        fontWeight: 300,
                        fontStyle: "normal",
                        "--nav-c": link.color,
                        "--nav-c-deep": link.colorDeep,
                        "--nav-c-default": link.defaultTone === "light" ? link.color : link.colorDeep,
                      } as React.CSSProperties}
                    >
                      {link.name}
                    </SectionAnchor>
                  ))}
                </nav>
                <button
                  type="button"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                  className="z-50 relative cursor-pointer transition-opacity duration-200 hover:opacity-70 active:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md flex items-center justify-center p-3 -mr-3"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
                </button>
              </div>
            </div>

            {/* Mobile inner page header */}
            <div className="lg:hidden page-gutter pt-4 pb-3">
              <div className="flex items-center justify-between">
                <Link href="/" className="tracking-tighter leading-[0.9] text-center">
                  <span
                    className="block"
                    style={{ fontFamily: "'Jacquard 24', system-ui", fontSize: "36px" }}
                  >
                    Fractal
                  </span>
                  <span
                    className="font-serif block italic"
                    style={{ fontSize: "21px", textTransform: "none", fontWeight: 100 }}
                  >
                    Collective
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                  className="z-50 relative cursor-pointer transition-opacity duration-200 hover:opacity-70 active:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md flex items-center justify-center p-3 -mr-3"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Home page scrolled — compact bar, same branding size as full navbar */
          <div className="py-4 flex items-center justify-between page-gutter">
            <Link href="/" className="tracking-tighter leading-[0.9] text-center">
              <span
                className="block"
                style={{ fontFamily: "'Jacquard 24', system-ui", fontSize: "clamp(42px, 8vw, 82px)" }}
              >
                Fractal
              </span>
              <span
                className="font-serif block italic"
                style={{ fontSize: "clamp(27px, 5vw, 48px)", textTransform: "none", fontWeight: 100 }}
              >
                Collective
              </span>
            </Link>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="z-50 relative cursor-pointer transition-opacity duration-200 hover:opacity-70 active:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md flex items-center justify-center p-3 -mr-3"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
            </button>
          </div>
        )}
      </motion.header>

      {/* Menu overlay — vertical list of section pages */}
      <motion.div
        initial={false}
        animate={mobileMenuOpen ? "open" : "closed"}
        variants={{
          open: { opacity: 1, pointerEvents: "auto" as const },
          closed: { opacity: 0, pointerEvents: "none" as const },
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.3, ease: "easeInOut" }
        }
        className="fixed inset-0 z-40 bg-background text-foreground overflow-y-auto"
        style={{ top: headerHeight }}
      >
        {/* Section page list */}
        <nav className="flex flex-col w-full pt-4 pb-8 page-gutter max-w-md mx-auto">
          {overlaySectionLinks.map((link) => {
            const letter = link.name === "Political Club" ? "PC" : link.name[0];
            const rowClassName = "flex items-center gap-5 min-h-[56px] py-3 border-b border-foreground-faint cursor-pointer hover:bg-foreground/5 active:bg-foreground/10 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground";
            const rowStyle = { borderLeft: `3px solid ${link.color}`, paddingLeft: "16px" };
            const content = (
              <>
                <span
                  style={{
                    fontFamily: "'Jacquard 24', system-ui",
                    fontSize: "36px",
                    lineHeight: 1,
                    color: link.color,
                    minWidth: "44px",
                  }}
                >
                  {letter}
                </span>
                <span
                  className="text-label text-foreground"
                >
                  {link.name}
                </span>
                {link.external && <ArrowUpRight aria-hidden="true" className="ml-auto shrink-0 text-foreground" size={20} />}
              </>
            );
            return link.external ? (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className={rowClassName}
                style={rowStyle}
              >
                {content}
              </a>
            ) : (
              <button
                key={link.name}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLocation(link.href);
                }}
                className={rowClassName}
                style={rowStyle}
              >
                {content}
              </button>
            );
          })}
        </nav>
      </motion.div>
    </>
  );
}
