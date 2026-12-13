---
version: "0.3.0"
name: "Fractal NYC"
description: "Asimov-Collective editorial aesthetic for fractal-nyc — cream and charcoal, italic Fraunces headings over a JetBrains Mono body, six themed houses each owning a {light, deep} palette pair. Mobile-first 375px baseline; no dark mode."
colors:
  background: "#f8f6f0"
  foreground: "#171717"
  foreground-muted: "#525252"
  foreground-faint: "#dddad5"
  house-co-living-light: "#AEB175"
  house-co-living-deep: "#4F5B0D"
  house-events-light: "#E5A794"
  house-events-deep: "#CA5C4E"
  house-campus-light: "#51805C"
  house-campus-deep: "#1A3A2E"
  house-education-light: "#B22B23"
  house-education-deep: "#4C0000"
  house-library-light: "#C889AB"
  house-library-deep: "#A33E6F"
  house-political-club-light: "#82AFA2"
  house-political-club-deep: "#084247"
  section-story: "#D4BA58"
  section-people: "#C49040"
  section-people-deep: "#452A06"
typography:
  font-display:
    fontFamily: "Jacquard 24, serif"
  font-sans:
    fontFamily: "Inter, system-ui, sans-serif"
  font-mono:
    fontFamily: "JetBrains Mono, monospace"
rounded:
  sm: "0.25rem"
  md: "0.5rem"
  lg: "0.75rem"
  xl: "1rem"
spacing:
  "0": "0rem"
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "7": "1.75rem"
  "8": "2rem"
  "10": "2.5rem"
  "12": "3rem"
  "14": "3.5rem"
  "16": "4rem"
  "20": "5rem"
  "24": "6rem"
  "32": "8rem"
  "40": "10rem"
  "48": "12rem"
  "60": "15rem"
components:
  button-default:
    backgroundColor: "var(--accent, currentColor)"
    backdropFilter: "blur(6px)"
    textColor: "#ffffff"
    border: "var(--accent, currentColor)"
    rounded: "{rounded.md}"
    padding: "1.25rem 2rem"
    typography: "{typography.font-mono}"
    hoverBackgroundColor: "var(--btn-fill, rgba(242, 234, 216, 0.16))"
    hoverTextColor: "var(--btn-text, var(--accent, currentColor))"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "1.25rem 2rem"
    typography: "{typography.font-mono}"
  button-ghost:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "1.25rem 2rem"
    typography: "{typography.font-mono}"
  button-link:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.font-mono}"
  house-banner-svg:
    backgroundColor: "{colors.house-co-living-deep}"
    textColor: "{colors.house-co-living-light}"
    typography: "{typography.font-display}"
---

# Fractal NYC — Design System

## Overview

Fractal NYC is an editorial site in a warm-print key: cream surfaces, charcoal type, oversized italic Fraunces headings, a JetBrains Mono body, and Jacquard 24 display accents.

Fractal is organized into six themed **houses** — Co-Living, Events, Campus, Education + Accelerator, Library, and Political Club — one per sector of the organization. Each house owns an accent color pair (`{light, deep}`) that brands its sector and themes its own pages. The houses are where the site's color lives.

(**v0.3.0 content port:** the *Visit* house was renamed *Co-Living* and *Publications* → *Library*, with user-facing names, slugs, routes, and matching `house-co-living-*` / `house-library-*` tokens. The *Story* page folded into Home, so Story is now a Home section rather than a route, but keeps its `section-story` accent.)

(**Education hub:** Accelerator is a program within the Education house, not a seventh house. `/education` now leads with Fractal University as its primary identity and presents its reviewed public catalog as a Library-style archive. The standalone Accelerator promotion is intentionally omitted from this page alternative, while its source data, catalog course, legacy redirect, and future destination remain intact. The portal reproduces a reviewed static catalog snapshot as one wide floating card collection, with subject filtering, inline touch-first descriptions/bios, fine-pointer previews, groups, and Campus-style public information—without an iframe, runtime scrape, authentication, or a separate `/fractalu` route. The navbar has one internal Education link. The octahedron retains separate `Accelerator` and `FractalU` labels and vertices, but both route internally to `/education`; route-driven rotation deliberately uses Accelerator as the representative pose while both nodes share the active glow. Legacy `/accelerator` and `/new-liberal-arts` paths redirect internally to the hub.)

(**Footer removed:** the visible site footer — the black CTA band and the "Fractal Collective" wordmark band — was removed. `Footer.tsx` now renders only an empty, zero-height `<footer data-site-footer aria-hidden="true" />` marker, retained **solely** as the anchor `useBannerAboveFooter` measures against to keep the flanking pennant banners from overrunning the page end. Do not add visible chrome there.)

Two foundations:

1. **Mobile-first, 375px baseline.** Every page and component is designed at phone width first. Wider viewports are progressive enhancement.
2. **A quiet base so the houses can be loud.** The base is deliberately neutral — cream surfaces, charcoal text, one scheme, no dark mode — so the accent house colors carry the brand and signal Fractal's different sectors. There are so many pops of color from the houses that the base is kept simple, letting those accents read. Hierarchy comes from typography, contrast, and whitespace; color comes from the houses.

Political Club is reachable by direct route (`/political-club`) but hidden from the navbar via the `hideFromNavbar` flag in `src/data/houses.ts` (a companion `hideFromBanners` flag drives the `VISIBLE_HOUSES` filter). Its complete per-page banner asset and wrapper are prepared for a future slot but intentionally remain unmounted.

Political Club is intentionally **not surfaced at initial launch**, but it remains fully in the codebase and on the token system — it carries its `house-political-club-{light,deep}` pair like every other house — so it is launch-ready the moment it is re-enabled, with no token or styling work left to do. The People page is listed in the hamburger overlay, after Events, and stays off the desktop header and the octahedron nodes.

## Colors

The system declares **19 color tokens**: 4 surface tokens that drive the page chrome, 12 house tokens (6 houses × `{light, deep}`) that theme each house's pages, banner, and avatar, and 3 non-house section tokens — the single accent `section-story` and the `section-people` / `section-people-deep` pair (see [Non-house section colors](#non-house-section-colors)).

The surface palette is deliberately lean: cream (`background`) is the page, and the rest is charcoal in three weights — `foreground` → `foreground-muted` → `foreground-faint`, darkest to faintest. Neutral fills are `foreground` at low opacity (e.g. `bg-foreground/5` for the gallery image placeholder) rather than a dedicated fill token; focus rings and text selection use `foreground` directly. The site's color *accents* come from the house palette, not a neutral accent token.

### Surface palette

| Token | Hex | Role |
|---|---|---|
| `background` | `#f8f6f0` | Canonical cream. The page surface. |
| `foreground` | `#171717` | Canonical charcoal — the voice. Dominant text color, plus low-opacity neutral fills (`bg-foreground/5`), focus rings, and text selection. |
| `foreground-muted` | `#525252` | Mid charcoal — the secondary text color, softer than `foreground` for supporting prose, asides, and metadata. Tuned for WCAG AA contrast on cream. |
| `foreground-faint` | `#dddad5` | Faintest charcoal — soft borders / hairlines and quiet structural dividers (the default border color). |

### Houses

Each house has an internal data-model `id` (used in routes and `src/data/houses.ts`) and a human-facing display name. The internal `id` stays abstract and decoupled from the display name (`neighborhood`→Co-Living, `school`→Education, `forum`→Political Club, `lab`→Library) — an intentional convention, so look houses up by `id`. House **tokens** follow the *display-name* slug, so UI labels map directly to tokens and a rename (Visit→Co-Living, Publications→Library) carries the token with it.

| Internal ID | Display name | Token slug prefix |
|---|---|---|
| `neighborhood` | Co-Living | `house-co-living-{light,deep}` |
| `events` | Events | `house-events-{light,deep}` |
| `campus` | Campus | `house-campus-{light,deep}` |
| `school` | Education | `house-education-{light,deep}` |
| `lab` | Library | `house-library-{light,deep}` |
| `forum` | Political Club | `house-political-club-{light,deep}` |

| Token | Hex |
|---|---|
| `house-co-living-light` | `#AEB175` |
| `house-co-living-deep` | `#4F5B0D` |
| `house-events-light` | `#E5A794` |
| `house-events-deep` | `#CA5C4E` |
| `house-campus-light` | `#51805C` |
| `house-campus-deep` | `#1A3A2E` |
| `house-education-light` | `#B22B23` |
| `house-education-deep` | `#4C0000` |
| `house-library-light` | `#C889AB` |
| `house-library-deep` | `#A33E6F` |
| `house-political-club-light` | `#82AFA2` |
| `house-political-club-deep` | `#084247` |

`HOUSES[id].palette: { light, deep }` in `src/data/houses.ts` is the single source of truth for house color, and each house has exactly two colors — the pair is the unit.

**Scope:** house colors live on their own house's pages. On a house's page, its pair may color display headings, the monogram letter, eyebrows, focus rings, and chrome. Most houses use `{light}` as the page background and `{deep}` as the accent; **Political Club and Education invert** (page background `{deep}`, accent `{light}`) — per-page decisions applied in `PoliticalClubPage.tsx` and `EducationPage.tsx`. Education uses cream for essential text and boundaries on the deep field because its `#B22B23` light accent has only 2.50:1 contrast against `#4C0000`; the red remains decorative there. On cream cards, `#B22B23` reaches 5.96:1 and may be used for labels, arrows, borders, and focus. Cream on the Education-light fill also reaches 5.96:1 and is the required pairing for essential text inside any Education-light control fill. Charcoal text is never placed on the Education-light fill, and essential content directly on the deep field remains cream.

### Non-house section colors

A small category distinct from the six houses: section pages that aren't houses but still carry canonical brand color. They are sourced from the exported `SECTIONS` record in `src/data/houses.ts` (the canonical real-hex home), mirrored by `--color-section-*` tokens in `src/index.css`. A test (`src/__tests__/section-tokens-sync.test.ts`) keeps the two in lockstep, exactly like the house-token check.

**Houses flood; Story reads as cream; People floods gold.** A house page is *color-flooded* — its `{light, deep}` pair fills the page background and accents. Story is intentionally different: it uses the shared cream background, charcoal text, and one `{accent}` for identity and decoration, so its token name has no variant suffix. People keeps its unsuffixed `{accent}` (still the nav swatch, octahedron face, and Home label) but, as a main page, floods its own page with that gold and pairs it with a `{deep}` bronze.

| Token | Hex | Shape |
|---|---|---|
| `section-story` | `#D4BA58` | Story identity and decorative light gold |
| `section-people` | `#C49040` | People identity gold; the `/people` page surface |
| `section-people-deep` | `#452A06` | Deep bronze on People gold — SectorHeader, fractal pattern, and pennant fill |

**People** is a *gold-flooded* section (operator-approved change from the earlier cream treatment). The `/people` page uses `section-people` as its surface with charcoal text (`text-foreground`, 6.33:1) and `section-people-deep` as its accent: the SectorHeader letter/name (4.67:1 on the gold), the fractal pattern, and the fill of the People pennant, whose line art and lettering are the gold. Muted grey (`foreground-muted`) fails on the gold, so secondary text there is charcoal at reduced opacity, never below 80%. Contributors are rows with an 80px round portrait on the left, then the name with link logos on one line and the role beneath, separated by 20% charcoal hairlines. The portrait is a face photo (`public/images/people/`, 288px WebP) or, when there is none, mono initials at 80% charcoal on a 10% charcoal disc. Both share a 25% charcoal hairline ring and are decorative (hidden from assistive tech, since the name sits right beside them). The page is listed in the hamburger overlay (label **People**, Jacquard monogram **P**, gold letter and left border from `SECTIONS.people.accent`) and stays out of the desktop header via `EXTRA_HIDDEN_HREFS` in `Navbar.tsx`. It remains fully tokenized — its `/people` route, octahedron face, and nav swatch read from `SECTIONS.people.accent`, and its page decoration from `SECTIONS.people.deep`.

**Story** is a *cream* section. Since it isn't a house, it reads as a **cream background with charcoal text** and a **single gold identity accent** (`section-story` `#D4BA58`) rather than a color flood. The accent appears only as decoration — the SectorHeader letter/name and the fractal-diagram frame/center — while all body text stays charcoal (`text-foreground`), since gold-on-cream fails WCAG for small text. Story's color is sourced from `SECTIONS.story.accent`. **v0.3.0 content port:** the Story *page* folded into Home, so the story content (SectorHeader, origin narrative, `FractalDiagram`, photo gallery, "Curious about Fractal?" callout) now renders as a Home section rather than at `/story`; the `SECTIONS.story` source and octahedron face remain.

The Home “Curious about Fractal?” label uses the People accent directly, connecting that invitation to the People section. Charcoal on `#C49040` is 6.33:1, but `#C49040` as foreground text on cream is only 2.62:1, so this small gold label is an **operator-approved decorative text exception**. It must not be used for body copy, controls, or essential instructions; those remain charcoal on cream.

### Surface + text pairings

Two text colors carry the entire site: charcoal (`text-foreground`) and cream (`text-background`). Which one a surface takes is driven by the surface's **perceived luminance**, not by the `-light` / `-deep` token name. A light fill takes charcoal; a dark or saturated fill takes cream:

| Surface luminance | Text | Examples |
|---|---|---|
| Light (cream + light house fills) | `text-foreground` (charcoal) | `bg-background`, `bg-house-co-living-light`, `bg-house-events-light` |
| Dark / saturated (charcoal + dark/saturated house fills) | `text-background` (cream) | `bg-foreground`, `bg-house-campus-light`, `bg-house-education-deep`, `bg-house-library-deep`, `bg-house-political-club-deep` |

The token suffix does **not** decide the text color. Library's new light surface (`#C889AB`) takes charcoal because it yields 6.51:1. Campus's light surface (`#51805C`) remains paired with cream because cream (4.23:1) is stronger than charcoal (3.92:1), although it falls just below AA for normal text; treat that as a known inherited surface exception pending a dedicated accessibility pass. The luminance of the actual surface decides, not the `-light`/`-deep` label.

Secondary / supporting text uses `text-foreground-muted` (`#525252`).

Set the text color explicitly on the same node as the surface. A nested cream surface inside a house page re-asserts `text-foreground` on the inner surface, so text always pairs with its actual background rather than inheriting from the page cascade.

The palette reference records element-specific contrast rather than implying every pair is interchangeable. In particular, the `{light,deep}` contrast is below 3:1 for Events, Campus, Education, and Library; those pairs may be used as adjacent fields or decoration, but not as a claim that small text in one house color is readable over the other. Body text uses the explicit charcoal/cream surface pairings above.

### 3D-scene palette (out-of-token)

The WebGL hero scenes combine canonical data-sourced accents with a small material/light palette that lives **deliberately outside** the 2D token system. The two visible gold roles come from `SECTIONS`: Story supplies the lighter streaming/highlight role and People supplies the darker connector/structure/fallback role. Three.js materials and lights still set their subordinate depth colors in JS props, where CSS custom properties don't resolve; those remaining raw hex literals are sanctioned exceptions, grandfathered in `scripts/design-conformance.baseline.json` (this section is the *intent* half of that baseline entry). They never appear in 2D CSS — reach for them only inside the `three/` scene code.

| Source | Colors | Role |
|---|---|---|
| `OctahedronHero.tsx` | `#e8e0d0` `#bb8844` `#cc9955` `#8a7a6a` | low-opacity shell base/emissive depth tints and the deferred Political Club face placeholder |
| `FractalCityScene.tsx` | `#ffaa66` `#ffcc88` `#f5f0ea` `#aabbcc` `#ffffff` | scene point/directional lights + ambient (`#aabbcc` is the cool fill `directionalLight`) |
| `heroNavNodes.ts` | `SECTIONS.story.accent` `SECTIONS.people.accent` | canonical visible hero roles: Story for streaming/highlight; People for connector/structure and `PALETTE_FALLBACK` |

## Typography

Four families ship, mapped onto three semantic tiers. Two families are declared as tokens (`font-sans`, `font-mono`); the two display families have their rules in global CSS.

- **Fraunces** (`font-serif`) — the **Display** tier: headings, titles, and editorial highlights. Bare `h1–h6` default to plain Fraunces (family only, no forced case/style/weight); the visual tier is set explicitly at the call site via `.text-display` / `.text-title` / `.text-subtitle`. Heading LEVEL (document outline / a11y) is decoupled from visual TIER.
- **Inter** (`font-sans`) — the **Body** tier: the content family for body copy, leads, asides, and editorial sign-offs (bylines, attributions).
- **JetBrains Mono** (`font-mono`) — the **Chrome** tier: the non-content UI furniture — all the buttons, bars, labels, metadata, inputs, and frames that let users *control* the software (think address bar, tabs, nav buttons, status bars).
- **Jacquard 24** — a display script (sits within the Display key). It headlines the Navbar, where a `[style*="Jacquard"]` rule in `src/index.css` renders it in its natural case and posture; it also appears as the monogram letter and arc tagline inside each per-page banner SVG, where the family is embedded (base64) directly in the SVG so it renders independent of page CSS. The Navbar is a **bespoke inline-styled display surface**: the whole mega-menu sets `fontSize`/`fontWeight`/`fontFamily` directly (`Navbar.tsx`, e.g. lines ~78, 90, 100, 180, 186, 218, 225, 273, 285, 318, 347), mixing Jacquard 24 caps with weight-100/300 mono and `clamp()` sizing — deliberately **outside** the semantic `.text-*` scale. It's low-consistency-expectation signature chrome; don't normalize it onto the type utilities.

Global rules: `body` renders normal-case by default; uppercase is opt-in via `.font-serif` or the chrome utilities below.

### Semantic type scale

The scale is delivered as utility classes in `src/index.css`. Each utility maps to exactly one Tailwind size.

**Display tier (Fraunces)**

| Utility | Rendering | Tailwind size |
|---|---|---|
| `.text-display` | upright, weight 300, uppercase, tracking 0.04em, leading 1.1 | `text-4xl md:text-7xl` |
| `.text-title` | italic, weight 350, mixed-case, tracking 0.04em | `text-3xl md:text-5xl` |
| `.text-subtitle` | upright, weight 300, mixed-case, tracking 0.04em | `text-xl md:text-2xl` |

`.text-title` and `.text-subtitle` pin `text-transform: none` themselves, so call sites get mixed-case without a modifier.

**Body tier (Inter, normal-case)**

| Utility | Rendering | Tailwind size |
|---|---|---|
| `.text-body` | weight 400 | `text-base` |
| `.text-body-lead` | weight 300, leading 1.7 | `text-lg` |
| `.text-aside` | weight 400, italic, leading-relaxed | `text-base` |

`.text-aside` is the editorial italic voice — quotation attributions, role labels, and parenthetical asides. It pairs with `.text-subtitle` on quoted passages: the quote uses `.text-subtitle`, the attribution uses `.text-aside`. Article Card author bylines and Course Card instructor names instead use upright Inter through `.text-body`. Card categories and compact facts remain mono chrome through `.text-label`.

Inline `<strong>` emphasis in body copy renders at `font-semibold` (weight 600) over the Inter-400 body — the sanctioned body-emphasis weight (used in `Campus.tsx`). `<strong>` semantically wants visual weight, and 600 is a measured editorial bump rather than a bold.

**Chrome tier (JetBrains Mono)**

| Utility | Rendering | Tailwind size |
|---|---|---|
| `.text-label` | uppercase, weight 500, tracking 0.1em | `text-sm` |

The single chrome label utility — overline labels, form labels, inline metadata all reach for `.text-label`.

**Mono-display tier (JetBrains Mono)**

| Utility | Rendering | Tailwind size |
|---|---|---|
| `.text-mono-display` | mono, weight 100, uppercase, relaxed leading | `text-sm md:text-base` |

Body-length passages that carry the chrome tier's mono-uppercase identity but read as paragraphs — editorial / manifesto prose, e.g. the Home page's Golden Age Protocol section.

**Input tier (JetBrains Mono)**

| Utility | Rendering | Tailwind size |
|---|---|---|
| `.text-input` | mono, weight 400, uppercase | `text-base` |

For `<input>`, `<textarea>`, `<select>`, and other typeable controls. Sized at 16px (the iOS no-zoom threshold) with normal tracking; typed text renders uppercase by design.

**Button** (`src/components/ui/button.tsx`)

| Size | Padding | Type |
|---|---|---|
| `default` | `px-8 py-5` | `text-sm tracking-widest uppercase font-medium` |

The Button ships a single `default` size — JetBrains Mono, uppercase, `tracking-widest`, `font-medium`.

## Layout

**Mobile-first, 375px baseline.** Write the mobile layout first; all breakpoints are additive enhancements.

### Breakpoints

Two structural breakpoints on Tailwind's defaults (`sm 640 / md 768 / lg 1024 / xl 1280`). Synthesized from Apple HIG size classes (compact/regular) and Material 3 window classes — assign each concern to exactly one:

| Name | Tailwind | Range | What flips |
|---|---|---|---|
| **Compact** | (base) | <768 | single column; mobile nav (hamburger + overlay); `.page-gutter` at its 24px floor |
| **Medium** | `md:` | 768–1023 | *refinement only* — type scale, 2-col media grids, wider gutter. **Not** the structural switch. |
| **Expanded** | `lg:` | 1024–1279 | **the** desktop structural break — 3-col navbar grid, full hero search, multi-column layouts, inner-page desktop header |
| **Wide** | `xl:` | ≥1280 | max-width containers cap; gutter at its 64px ceiling |

**The one rule:** *structural* layout (navbar grid, hero, inner-page header, column count) flips at **`lg` (1024)** everywhere. *Refinement* (gutter step, type scale, media grids) steps at **`md` (768)**. Never introduce a second "goes desktop" line.

### Horizontal gutter — `.page-gutter`

**One rule replaces three.** Use the `.page-gutter` utility (`src/index.css`) for every page-edge inset. It floors at the phone-comfortable 24px (meets Apple's 16–20pt guidance), scales on the editorial 4.5% intent (as `4.5vw`, Material-3 flavored), caps at 64px (Apple-style restraint — never sprawls), and folds in `env(safe-area-inset-*)` so a landscape notch never overlaps content:

```css
.page-gutter { padding-inline: max(clamp(1.5rem, 4.5vw, 4rem), env(safe-area-inset-left), env(safe-area-inset-right)); }
```

| Viewport | `.page-gutter` |
|---|---|
| 375 (phone) | 24px (floor) |
| 768 (md) | ~35px |
| 1440+ | 64px (ceiling) |

**Deprecated for page edges — do not reintroduce:** `px-6` / `px-[4.5%]` / `md:px-[22%]` / stepped `px-6 md:px-8`. (Those remain fine as *component/card* padding; the deprecation is only for the page-edge gutter role.) **Gutter ≠ measure:** `.page-gutter` only prevents edge-touching; cap readable line length with a `max-w-*` container. Single-column editorial pages use **`page-gutter mx-auto max-w-2xl`** (the replacement for the old `md:px-[22%]` inset).

### Containers

Choose the narrowest `max-w-*` that fits. Named ladder:

| Role | Tailwind | px |
|---|---|---|
| single-column editorial body | `max-w-2xl` | 672 |
| longer-form prose | `max-w-3xl` | 768 |
| standard section content | `max-w-5xl` | 1024 |
| full-width sections / card grids | `max-w-7xl` | 1280 |
| publications archive (widest) | `max-w-[1600px]` | 1600 |
| overlay nav list | `max-w-md` | 448 |
| hero / banners / background | (none) | full-bleed |

### Vertical rhythm

Section spacing climbs steeply from compact surfaces to major narrative breaks:

- `py-12 md:py-20` — compact (small surfaces, dense lists).
- `py-20 md:py-32` — standard sections.
- `py-32 md:py-48` — feature sections.
- `py-40 md:py-60` — golden-age section break, between major narrative beats.

### Spacing tokens

The `spacing:` YAML key inventories the numeric Tailwind steps in use across `src/` (`py-*`, `px-*`, `gap-*`, `space-y-*`, `space-x-*`); values are the Tailwind defaults (one unit = `0.25rem`).

## Elevation & Depth

The system is **near-flat**: hierarchy is carried by typography (oversized Fraunces vs. mono body), color contrast (charcoal on cream, house deep on house light), and editorial whitespace.

The one true-depth surface is the OctahedronHero 3D scene — see **Components**.

## Shapes

The shape language is editorially square, with a small soft-corner radius for interactive elements and two signature motifs: the Mandelbrot corner and the pennant banner.

### Rounded scale

Radii map to semantic roles, not arbitrary sizes:

| Class | Role | Example |
|---|---|---|
| `rounded-sm` | images | `GalleryImage` |
| `rounded-md` | interactive controls (buttons, inputs, dropdowns, navbar menu buttons) and containers (note cards, embeds) | `button.tsx`, Hero combobox, `VisitPage` note |
| `rounded-lg` | cards | `DocumentBadge`, `ArchiveSearch`, Story TalkCard |
| `rounded-full` | pill shapes: tag-filter pills and accent bars | `TagFilter`, accent bars |

(`rounded.xl` is declared in tokens but currently unused.)

### Borders

Borders resolve to one of three semantic tiers — pick by intent, not by eye:

| Tier | Value | Role | Example sites |
|---|---|---|---|
| **Structural** | `border-foreground-faint` | Default frames, dividers, hairlines. The sitewide default (`* { border-foreground-faint }`). | footer divider, publications cards (`DocumentBadge`, `ArchiveSearch`, Story TalkCard), Navbar menu-row dividers, PublicationsPage section rule |
| **Definition** | `border-foreground/20` | A defining container edge on cream, without emphasis. | Hero search input + results dropdown, Hero keyboard-nav popover |
| **Emphasis** | `[border-color:var(--accent,currentColor)]` | Themed house/section accent border — the same accent the button uses. For containers that want to carry the house color. Inherits `--accent` (set per page on `<main>`); falls back to `currentColor`. | `button-default`, Visit "Note" card (`VisitPage`), Events Luma embed (`EventsPage`) |

The `--accent` custom property is set on each page's `<main>` to that page's house/section color and read by both the button and the Emphasis-tier borders. Focus/hover states (e.g. the Hero input's `focus:border-foreground/40`, the lab `focus:border-house-publications-deep/60`) sit deliberately outside this resting-tier vocabulary — they are transient states, not resting borders.

### Mandelbrot corners

The Button `default` variant places four `MandelbrotIcon` glyphs at 4px insets from each corner — 20px, opacity 0.8, rotated to face center. This is the brand shape signature for primary CTAs; the outline / ghost / link variants render clean (no corners).

The reusable `MandelbrotCorners` wrapper (`src/components/ui/MandelbrotCorners.tsx`) puts the same motif around any container — a note card, a badge, an embed panel. **Invariant:** when the wrapped container holds text, its padding on every side, at every breakpoint, must be ≥ `inset + iconSize` so the glyphs stay clear of the copy:

| `size` | inset | icon | min padding |
|---|---|---|---|
| `xs` | 4px | 20px | **24px** (`p-6`) |
| `sm` | 6px | 30px | **36px** (`p-9`) |
| `md` | 8px | 45px | **53px** (`p-14`) |
| `lg` | 10px | 60px | **70px** (`p-16`+) |

### Pennant banner

The pennant motif lives in six canonical per-house SVGs, plus one People section pennant built on the same shell (see [Components](#components)). Each is a tall, downward-pointing pennant with a V-notch at the bottom, house-specific line art, a Story-gold inset outline, a lowercase Jacquard 24 name on an arc, and a centered monogram. Story gold is reserved for the inset outline; both text roles use the contrasting member of the asset's house pair. Lowercase labels use per-name sizes from 14–20px for legibility without clipping their arcs. The whole shape is **baked into a single SVG file** (`/images/banners/*-banner.svg`, exact `viewBox="0 0 122.72 368.16"`) rather than regenerated at runtime. The baked image remains the bottom layer so each asset's embedded, name-specific Jacquard subset draws without page-CSS dependencies. The shared Painted Relic renderer masks local Rough Linen texture layers to that same silhouette.

## Components

Five components are modeled in the `components:` YAML block; the rest are described here in prose.

### YAML-modeled

**`button-default`** — the FRAC-52 frosted-glass CTA. An accent-filled surface (`bg-[var(--accent,currentColor)]`) under a `backdrop-filter: blur(6px)` frost, with a matching accent border (`[border-color:var(--accent,currentColor)]`), white text, a tiled paper-grain overlay (`PAPER_GRAIN_BG` — a 320×320 fractal-noise SVG at `mix-blend-mode: overlay`, opacity 0.35), and the four Mandelbrot corner glyphs. Padding `px-8 py-5`; soft drop shadow. The accent (`--accent`) is set per house page on `<main>`, falling back to `currentColor`. Hover swaps to a cream fill (`hover:bg-[var(--btn-fill,rgba(242,234,216,0.16))]`) with accent-colored text. Real focus-visible ring (`focus-visible:ring-2 ring-foreground`).

**`button-outline`** — same padding, transparent background, `border border-current`, no corner glyphs. Hover `bg-foreground/5`. For secondary or compact uses.

**`button-ghost`** — no chrome; hover affords interaction via `hover:underline underline-offset-4`. For tertiary actions.

**`button-link`** — inline text action for sitting inside prose. Zero padding, `underline underline-offset-4`, hover `text-foreground/80`.

**`house-banner-svg`** — the per-page pennant banner. The six canonical baked-art components are `CoLivingBannerSVG`, `EventsBannerSVG`, `CampusBannerSVG`, `EducationBannerSVG`, `LibraryBannerSVG`, and `PoliticalClubBannerSVG`, each loading the equivalently named file under `/images/banners/` through one shared `PaintedRelicBanner`. `PeopleBannerSVG` (`people-banner.svg`) is the one non-house pennant: same shell and renderer, `section-people-deep` foundation, `section-people` gold motif, label, and "P" monogram. Every asset uses the common `122.72 × 368.16` shell and its approved house pair: one member for the foundation, the contrasting member for the motif, lowercase Jacquard label, and uppercase monogram. Story `#D4BA58` is reserved for the inset outline. Label sizes vary by name from 14–20px to preserve legibility without arc clipping; each asset retains its embedded, name-specific Jacquard subset. The SVG artwork is untouched and remains the bottom `<img>` while five non-interactive layers (diffuse, displacement/bump, roughness, patina, and dye) are masked to its silhouette. Painted Relic uses the single immutable preset texture `0.14`, bump `0.20`, roughness `0.14`, patina `0.42`, dye `0.34`, saturation `1.51`, contrast `1.08`. Patina and dye use the asset's foundation token (deep for Co-Living, Events, Campus, and Library; light for Education and Political Club). Runtime maps are the local 1024px WebP diffuse, displacement, and roughness maps derived from Poly Haven Rough Linen under CC0; no normal map or alternate material ships. A surfaced house page flanks its content with a pair of its decorative banner (an absolute `hidden md:flex` layer on desktop, a `flex md:hidden` in-flow pair on mobile; see `CoLivingPage.tsx`). Political Club's complete textured wrapper and asset are prepared for the future sixth-house slot but remain intentionally unmounted while that house is hidden. Accelerator is part of Education and does not receive a seventh banner.

### Prose-only

- **`OutboundLink` roles** — four link behaviors remain visually distinct without using size as component identity. **Standalone Link** is compact mono chrome with a diagonal arrow and a 44px target. **Outbound Text Link** is Inter text with an arrow and sits outside a sentence. **Inline Text Link** is underlined Inter inside prose and has no arrow. Outbound and Inline Text Links inherit either `.text-body` or `.text-body-lead` from their containing copy; neither owns a small, large, or “prominent” size. The internal `linked-title` role inherits its surrounding display-title typography and is not a public choice. HTTP destinations open safely in a new tab; `mailto:` and hash destinations stay in context. Campus's Crystal email is the canonical lead-size Inline Text Link, while the Education hero actions are Outbound Text Links inside a parent-owned lead context.
- **`FractalUniversityPortal`** — a native portal inside the deep Education page. Fractal University owns the page `h1`, subtitle, future-semester action, and accessible in-page information jump. Its transparent `relative z-20`, page-guttered Library-scale catalog is capped at 1600px so cream course/group cards float over the deep field while banner fragments remain visible through the gaps. The archive hierarchy is semester eyebrow, normal-case `Course Catalog` heading, support line, one divider, then a visible mono `Filter classes by subject` eyebrow that also labels the 44px subject-filter group, followed by one polite result announcement. Compact filters wrap in normal flow; Compact cards retain the complete summary and instructor name, hide the long biography below `48rem`, and present Schedule, Dates, Location, and Price as a two-by-two fact grid. At Medium the source-verified biographies return inline with roomier rhythm. One content-driven `auto-fit/minmax` grid holds the courses and four group cards follow. Every card uses 20px Mandelbrot corners and Library's 200ms lift/border/shadow response; reduced motion removes transforms while preserving the border and color affordance. Each card begins with the shared category lockup: a decorative token-colored icon beside the visible uppercase mono category. Course icons derive only from normalized category text: Craft→`Hammer`, Literature→`BookOpen`, Mind & Body→`Brain`, Movement→`Footprints`, Music→`Music2`, Nature→`Sprout`, Technology→`Cpu`, and Writing→`PenLine`; a new or unrecognized semester category immediately uses the generic `Shapes` fallback while preserving its original visible label. Editors never choose or store an icon per course. Normal-case titles link to the independently stored verified course document (with one source-accurate unlinked fallback), while application/video actions remain distinct. Linked title arrows are visible on touch and, on fine pointers, reveal/scale only when their owning title link is hovered or keyboard-focused—not when unrelated card content is hovered. At `64rem+` on hover-capable fine pointers descriptions and biographies become hover/focus previews, with instructor buttons supporting pin/unpin and Escape; large-text layouts retain the appropriate inline fallback. Multi-instructor courses preserve each exact biography as a separate ordered prose record inside one preview panel. The information, etiquette, and canon use Campus's `max-w-7xl` frame and `max-w-3xl` reading column; “Want to teach?” uses the Visit/Home-Story `MandelbrotCorners size="sm"` cream callout with `p-9`, and its inline teaching email follows the surrounding body prose rather than the mono label grammar retained by all other standalone Education outbound actions. Every nested surface reasserts its text pairing; HTTP actions explicitly open a safe new tab. It is never an iframe, runtime scrape, authentication surface, or separate route.
- **Navbar** — a bespoke inline-styled display surface, not just the wordmark. The wordmark is Jacquard 24 sized fluidly via `clamp()`, and the entire expanded mega-menu likewise sets `fontSize`/`fontWeight`/`fontFamily` inline (Jacquard 24 caps + weight-100/300 mono, `clamp()` sizing) — intentionally outside the `.text-*` scale (see §Typography). Treat it as signature chrome, themed but not on the semantic type system.
- **`FractalPattern`** (`src/components/ui/FractalPattern.tsx`) — the low-opacity Sierpinski-tessellation wallpaper placed as the first child of `<main>` so it sits behind content. Its `color` prop is injected straight into SVG `stroke`/`fill` **presentation attributes**, where `var()` does **not** resolve — so the value must be a **literal hex sourced from the data model** (`HOUSES.find(...).palette.{light|deep}` / `SECTIONS.*`), never a hand-typed hex and never a CSS var. FRAC-206 established the convention (Political Club: `const PC_COLOR = HOUSES.find(h => h.id === "forum")!.palette.light`); FRAC-219 extends it to the remaining house pages (Campus, Co-Living, Library, Events, Education, Accelerator).
- **Hero combobox** — the search/filter combobox on the homepage hero, with full combobox/listbox a11y semantics.
- **OctahedronHero** — the homepage 3D scene (Three.js / React Three Fiber): an eight-face octahedron, each face carrying a section photo, with auto-rotation and breathing animations all gated by `usePrefersReducedMotion()`. Keyboard users reach the destination routes via the `.sr-only-focusable` skip-nav. Face order is locked in `src/components/three/OctahedronHero.tsx`.

## Do's

- Design for the 375px mobile baseline first; treat every wider viewport as progressive enhancement.
- Use Fraunces for the Display tier (headings/titles) — set the visual tier explicitly via `.text-display` / `.text-title` / `.text-subtitle`; JetBrains Mono (`font-mono`) for the Chrome tier (labels, inputs, buttons, metadata); and Inter (`font-sans`) for the Body tier.
- Reach for semantic surface tokens (`background`, `foreground`, `foreground-muted`, `foreground-faint`) and the semantic type utilities (`.text-display`, `.text-body`, `.text-label`, …) rather than raw values.
- Use house tokens (`house-{slug}-{light|deep}`) inside that house's own pages, and keep each house to its two-color pair.
- Pair every surface with its text color explicitly on the same node, driven by the surface's perceived luminance (light → charcoal `text-foreground`; dark/saturated → cream `text-background`).
- Reach for the explicit tier utility a heading needs (`.text-display` for upright uppercase Fraunces, `.text-title` for italic mixed-case), and `normal-case` when a block needs mixed-case.
- Gate every animation on `usePrefersReducedMotion()` (or an equivalent `@media (prefers-reduced-motion: reduce)` rule).

## Design conformance (the governance loop)

This doc is the source of design **intent**; the code must conform, and any deliberate divergence must be reconciled back here.

- **Continuous gate** — `pnpm conformance` (CI: `.github/workflows/conformance.yml`) fails when a PR introduces a **net-new off-vocabulary color** — a raw hex that isn't a design token and isn't already grandfathered. The sanctioned token set is read live from `src/index.css` `@theme`, so renames never break the gate.
- **Blessing an intentional color** — if a raw value is a deliberate exception (e.g. a non-house page-identity color), record it: run `node scripts/design-conformance.mjs --update-baseline` to add it to `scripts/design-conformance.baseline.json`, **and** document the intent here. Drift gets conformed; intent gets written down — never merged silently.
- **Periodic sweep** — the `/design-audit` command does the full per-dimension coherence pass (color, typography, spacing, …): declared vocabulary vs used vocabulary, sorting divergences into consolidate / bless-and-document / flag. Use it to burn down the grandfathered baseline over time.
