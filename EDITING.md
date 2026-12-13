# Editing the Fractal NYC site

The sitemap and recipe reference for content edits. Use this when you need to find which file holds which copy.

For developers and AI agents working in the repo, see [`AGENTS.md`](./AGENTS.md) and [`DESIGN.md`](./DESIGN.md).

FractalU semester, course-card, and club-card data has an optional local-first Sanity editing path. All other content remains edited in the code/data sources listed here. See [`docs/sanity-cms.md`](./docs/sanity-cms.md) for Studio setup, fallback refreshes, TypeGen, and deterministic seed generation.

---

## What this doc covers

The shapes of edit this sitemap is built for:

- Replacing existing copy (a headline, paragraph, label, button text)
- Updating data (a house description, a person, a publication, a nav link, the footer email)
- Swapping an asset (a campus photo, a story photo, a banner image)
- Larger structural changes (adding a section, changing colors, reordering pages) — describe what you want in plain English and let Claude figure out the right files; the sitemap below tells you where to start looking.

---

## The general workflow

1. **Decide what you want to change.** Something concrete you can name — a specific headline, a description, a photo.
2. **Find the section in the [Sitemap](#sitemap--where-every-piece-of-copy-lives) below** and note the file it points to.
3. **Ask Claude to make the change.** Open Claude Code in the repo and describe the change, naming the file from the sitemap. (Alternative: attach the file in a [claude.ai](https://claude.ai) chat and ask there, then paste the full updated file back over the original.)
4. **Preview it.** Run `pnpm dev` from the repo root and open `http://localhost:5173`. The page updates as files are saved; hard-refresh (Cmd-Shift-R) if it looks stale.
5. **Confirm the change reads right** — on a phone-width window too. The site is mobile-first; check ~375px wide.
6. **Commit, push, and open a PR.** The site deploys from `master` via Netlify once the PR merges.

If step 5 fails, tell Claude what's wrong — one round of correction is usually enough.

## Quick Start prompt template

> I want to update the Fractal NYC site. The change I want is: **[describe the change in plain words]**.
>
> The relevant file is `[path from the sitemap]`. Make only this change — don't touch anything else.

---

## Sitemap — where every piece of copy lives

### Data files (edit these for the most common changes)

- **`src/data/houses.ts`** — the source of truth for the six houses and the people directory.
  - Each house: display name, tagline (*"Want to live here?"*, *"Want to host?"*, …), 2–3 paragraph description, color pair, leaders, external links, visibility flags.
  - `PEOPLE`: every person's name, role, houses, and social links.
- **`src/data/publications-documents.ts`** — every entry in the Publications archive (`/publications`): title, authors, description, URL, category, tags, `featured` flag.
- **`src/data/storyPhotos.ts`** — the Story page photo gallery: image paths, alt text, and gallery layout.
- **`src/data/fractalu-catalog.json`** — reviewed FractalU fallback snapshot. Update it alongside approved published catalog changes so first-paint/offline behavior stays aligned; see [`docs/sanity-cms.md`](./docs/sanity-cms.md).
- **`src/data/member-links.ts`** — canonical URLs for the unlisted Campus member guide (Stripe portal, Luma, Cuties, Discord).
- **`src/data/member-guide.ts`** — operational copy for `/members` (Wi-Fi credentials, etc.).

### Site-wide (every page)

- **Top navigation** — `src/components/layout/Navbar.tsx`
  - Wordmark: *"Fractal" / "Collective"*.
  - Two corner blurbs: `LEFT_TEXT` (*"In 2021, our small group of friends…"*) and `RIGHT_TEXT` (*"we believe small groups…"*).
  - Section links are derived from `houses.ts` plus hard-coded Story and People entries.
  - The hamburger overlay lists Campus, Co-Living, Education, Events, People, Library, and AI Accelerator. People is overlay-only; the desktop home header omits it.
- **Footer** — `src/components/layout/Footer.tsx`
  - **No editable copy.** The visible footer (Discord CTA, wordmark, copyright) was removed. `Footer.tsx` now renders only an empty `<footer data-site-footer>` marker kept for `useBannerAboveFooter` — don't add copy here. The old *"Curious about Fractal?"* Discord + one-on-one-chat-with-Ian CTA now lives in the Homepage (`src/pages/Home.tsx`).
- **Browser tab title & head metadata** — `index.html`. Also holds the font loading and image preloads (see [Asset swaps](#pattern-e--asset-swaps)).

### Homepage (`/` — `src/pages/Home.tsx`)

- **Hero** — the 3D octahedron scene with search box.
  - Search placeholder *"Explore Fractal…"*: `src/components/sections/Hero.tsx`.
  - Octahedron face images: `public/images/banners/` (mapped in `src/components/three/OctahedronHero.tsx`).
  - Background image: `public/images/hero/` (see [Asset swaps](#pattern-e--asset-swaps)).
- **"A Golden Age Protocol"** — headline and three paragraphs (Founding Fathers… scenius…) inline in `src/pages/Home.tsx`.
- **"As Seen In"** — press wordmarks, in order: Financial Times, The Atlantic, Bloomberg, Architectural Digest, Astral Codex Ten. Sits between the photo gallery and the "Curious about Fractal?" note. `src/components/sections/AsSeenIn.tsx`.

### Story (`/story` — `src/pages/StoryPage.tsx`)

- Headline *"From a Single Apartment to a Neighborhood Campus"* and the talks/podcasts intro: in the page file.
- **Talk & podcast cards** — the `TALKS` array in the page file: title, author, year, description, URL.
- **Origin story copy + diagram** — `src/components/sections/OriginStory.tsx` (diagram image: `public/images/fractal-nyc-diagram.png`).
- **Photo gallery** — `src/data/storyPhotos.ts`; images in `public/images/story/`.

### Campus (`/campus` — copy in `src/components/sections/Campus.tsx`)

The longest page; everything below is in `Campus.tsx`:

Sections, in page order:

1. **Hero** — headline *"Be Ambitious with Us"*, address link (Google Maps), the *"First time here?"* line with the guided-tour (cal.com) link and the `campus@fractalnyc.com` contact, the two membership buttons (`MembershipButtonGroup`: name, then "24/7 access · guests welcome" or "20 hrs/week · no guests" above the price), and a Join Discord button.
2. **Overview** — *"A campus in the heart of Williamsburg."* — the orientation paragraph (mission sentence + AI training program + daily community events) and the square-footage paragraph (text only; the real overview photos don't exist yet — see the TODO in `Campus.tsx`).
3. **Coworking** — free drop-in line pointing at the tour, the two membership tiers as HighlightBox cards with price + access rule + Stripe link (`membershipTiers` array, rendered by `MembershipTiers`), and the *"All members have access to:"* amenities list (`amenities` array).
4. **Events** — Luma calendar link, the free vs. paid hosting paths as two HighlightBox cards and the Fractal U mention.
5. **AI Accelerator** — what the program teaches (`acceleratorOutcomes` array) and the *"Apply to the Accelerator"* button.
6. **Meet the Space** — intro paragraph + the photo carousel.
7. **Stay in the Loop** — Discord button.
8. **Already a member?** — View Member Handbook (`/members`) and Manage Membership (Stripe portal).

- URLs live in the constants at the top of the file (Luma, Accelerator, Fractal U, the two Stripe checkouts, Google Maps, the `campus@fractalnyc.com` mailto, the cal.com tour, Discord).
- **Photo grid** — the `campusPhotos` array (src, alt, caption); images in `public/images/campus/`.

### Visit (`/visit` — `src/pages/VisitPage.tsx`)

- Headline *"Live Near 100 Friends & Peers"*, visitor-form CTA (Airtable URL), and the *"Note"* box explaining how staying here works — all in the page file.

### Events (`/events` — `src/pages/EventsPage.tsx`)

- Headline *"See You at Fractal"*, *"Host an event in our space"*; Luma calendar embed + link; hosting instructions; `campus@fractalnyc.com` — all in the page file. (The *"Stay in the Loop"* heading and its Discord button were removed.)

### Education hub (`/education`)

- Fractal University display identity, future-semester/information actions, and page composition: `src/pages/EducationPage.tsx`.
- Fractal AI Accelerator label, stable description, tracked action, and live URL: `src/data/education.ts`.
- Native Fractal University portal markup and behavior: `src/components/education/FractalUniversityPortal.tsx`.
- Reviewed Summer 2026 public catalog snapshot: `src/data/fractalu-catalog.json`; types, categories, source URL, and snapshot date: `src/data/fractalu.ts`.
- Education house palette and related external-link projection: `src/data/houses.ts`.

Fractal University is a deliberately static native snapshot of the public portal, not an iframe or runtime dependency. Canonical sources: `https://www.fractalu.nyc/` and `https://www.fractalu.nyc/info`; current snapshot verified **2026-08-25**. The snapshot records the verification timestamp, source `Last-Modified`, ETag, byte length, and SHA-256 in `sourceProvenance` so future refreshes can be compared against the exact reviewed HTML.

To refresh a semester, choose either editing path. The **agent path** directly updates the validated canonical `src/data/fractalu-catalog.json`. The **human workshop path** runs `pnpm components`, opens `/components/`, and chooses **Edit Education courses** to edit, preview, validate, and download a replacement `fractalu-catalog.json`. The workshop is local-only: it never writes, publishes, deploys, or verifies source provenance. In both paths, compare both canonical pages; update only publicly rendered course/group fields and links; update semester, `FRACTALU_SNAPSHOT_DATE`, and every `sourceProvenance` field; check every outbound label/href; run `pnpm typecheck`, `pnpm test`, and `pnpm build`; then visually verify filters, the one responsive floating-card collection, banner visibility through catalog gaps, Library-style lift/title-owned linked-arrow behavior, pointer previews, touch-visible descriptions/bios, and no horizontal overflow.

### FractalU class apply links (`/apply/<class-slug>`)

Each course's Apply button on `/education` goes to `/apply/<id>`, where `<id>` is the course `id` in `src/data/fractalu-catalog.json` (the Sanity `key`). The page looks up that class through the same catalog as Education: the published Sanity catalog when `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` are set, otherwise the bundled JSON. A new class added in Sanity gets a working link with no extra step. Unknown slugs, and classes with no http(s) application URL, show a short message that links back to `/education`.

The page asks for an email, sends one welcome note, stores the signup, then sends the student to that course's `applicationUrl` (the teacher's form). Students are not added to a mailing list.

- **Welcome email** — edited in the Resend dashboard, template alias `fractalu-welcome`: https://resend.com/templates/8bf66c60-da7e-4e12-b491-362446827976. Re-publish after edits. A student receives it once. Later applications still store a signup. The address is saved as a Resend contact with `unsubscribed: false`, no topics, and no segment, so broadcasts (which only go to segments) never include them.
- **Signup records** — one private JSON object per signup under `fractalu-signups/` in Vercel Blob (timestamp, email, class slug, class title).
- **Env vars** — `RESEND_API_KEY` (required for the note to actually send), `FRACTALU_FROM_EMAIL` (optional; default `Priya Rose <priya@fractalnyc.com>`, and reply-to follows that address, otherwise `priya@fractalnyc.com`), `BLOB_READ_WRITE_TOKEN` (already configured; records the signup). The fractalnyc.com domain must be verified in Resend or the send is skipped and the student still continues to the teacher's form.

Every course requires an ordered `instructors` array of exact `{ name, bio }` source records. When the source exposes multiple instructor tooltips, preserve each biography as a separate string in source order—never summarize, concatenate, or rewrite them. Each course title reads its external course-document destination from that record's independently editable optional `detailsUrl`; never substitute an application/calendar URL for a missing document link. Descriptions and instructor biographies are inline content on touch/narrow/large-text layouts and become hover/focus previews only on wide fine-pointer layouts. Missing links remain explicit source-accurate fallbacks—do not invent them. Do not add private fields, organizer/session metadata that is not visible, authentication, a `/fractalu` route, or a second FractalU program card. Accelerator source data remains deliberately separate from this FractalU-first page composition.

### Publications (`/publications` — `src/pages/PublicationsPage.tsx`)

- Headline and intro copy in the page file.
- **The archive itself** — add/edit/remove entries in `src/data/publications-documents.ts`; tag labels in `src/data/publications-tags.ts`.

### Political Club (`/political-club` — `src/pages/PoliticalClubPage.tsx`)

- Headline *"Maximum New York — A New Civics School"* and the CTA button. The page is intentionally hidden from the navbar (flags in `houses.ts`); the route stays live.

### Contributors (`/people` — `src/pages/PeoplePage.tsx`)

- Page header is the gold-page *"P / People"* mark only (no display headline; a visually hidden "People" heading remains for screen readers). Below that, the *"Contributors"* section, the intro *"Here are some of Fractal's contributors..."*, an untitled cream note card under the list (“fill out this form” links to `/people/add`; the note says the list was seeded by an AI agent from instructors and hosts with >10 events), and the closing *"Cuties"* section: *Fractal has an opt-in directory on Cuties. If you would like to make friends, date, or find collaborators, Cuties is a good place to do that.* (both Cuties link to cuties.app/community/fractal/directory). The add-yourself form is `/people/add` (`src/pages/AddContributorPage.tsx`): the People mark only, with a visually hidden “Add yourself” heading and no intro note. Fields are Name, Contribution to Fractal, Links (X, Twitter, Instagram, personal website etc), How can we contact you?, and Anything else. The directory — name, one headline role, and optional links — lives in `src/data/contributors.ts`. To link words inside a role, write them as `[words](https://…)`, e.g. `Founder, [Cuties](https://cuties.app/community/fractal/directory)`. The list is kept A–Z by display name and shown as rows (one column on phones, two on wider screens): a round photo on the left, then the name with link logos and the role beneath. To add or change a photo, save a square 288px WebP of their face as `public/images/people/<first-last>.webp` and set `photo: "/images/people/<first-last>.webp"` on their entry. Without a photo the page shows their initials. Each link shows as a small logo — X, Substack, Instagram, YouTube, SoundCloud, Spotify, or a globe for any other site (LinkedIn and GitHub links are not shown, so leave them out) — picked automatically from the link. Hidden from the navbar.

### Campus Accelerator Archive (`/cap` — `src/pages/CapPage.tsx`)

Unlisted historical program page with the shared Navbar. Full archived copy: `src/data/cap-archive.html`; original-style scoped CSS: `src/pages/CapPage.css`; images: `public/images/cap/`. Program and enrollment are inactive. See `docs/cap-archive.md` for provenance and refresh rules. Do not add a menu entry.

### Campus Member Guide (`/members` — `src/pages/MembersPage.tsx`)

Unlisted coworking-member guide for `https://members.fractalnyc.com`. Not a public navbar *destination* (no Members link in the menu). Uses the shared site header (Fractal Collective + hamburger) so members can reach the rest of the site. Headline *"Member Guide"*. Copy: `src/data/member-guide.ts` and the page file. Destinations (Stripe, Luma, Cuties, members Discord): `src/data/member-links.ts`. `/members/guide` redirects here. Operator steps (Vercel domain + Stripe Dashboard): [`docs/members-home.md`](./docs/members-home.md).

### The Protocol (`/the-protocol` — `src/pages/ProtocolPage.tsx`)

- Visual-only page (animated Sierpinski carpet, `src/components/sections/SierpinskiCarpet.tsx`). No copy.

---

## Example patterns

### Pattern A — Replace a single piece of copy

> In `src/pages/VisitPage.tsx`, change the headline "Live Near 100 Friends & Peers" to: **"[your new headline]"**. Make only this change.

**Verify:** `pnpm dev`, open `/visit` — the big display headline should read your new text.

### Pattern B — Edit house data (tagline, description, people)

House copy on banners, navigation, and house pages flows from `src/data/houses.ts`.

> In `src/data/houses.ts`, find the house with `id: "events"`. Change its `tagline` to: **"[new tagline]"** / update the second paragraph of its `description` to: **"[new paragraph]"**.

To add a person: ask Claude to add an entry to the `PEOPLE` array with name, role, house ids, and socials, following the existing entries.

### Pattern C — Add a publication to the archive

> In `src/data/publications-documents.ts`, add a new document following the existing entry shape: title **"[title]"**, authors **["person-id"]**, description **"[1–2 sentences]"**, url **"[link]"**, category **"[substack/essay/podcast/talk/video/social/project]"**, tags **["…"]**. Author ids must match `PEOPLE` ids in `src/data/houses.ts`.

**Verify:** open `/publications` and search for the new title.

### Pattern D — Site-wide copy (nav blurbs, footer)

> In `src/components/layout/Footer.tsx`, change the contact email to: **"[new email]"** everywhere it appears.

**Verify:** any page, scroll to the footer.

### Pattern E — Asset swaps

- **Campus photo:** drop the new image in `public/images/campus/`, then ask Claude to update the matching entry (src, alt, caption) in the `campusPhotos` array in `src/components/sections/Campus.tsx`.
- **Story photo:** drop the image in `public/images/story/` and ask Claude to add/update the entry in `src/data/storyPhotos.ts`.
- **Octahedron banner image:** drop the master PNG in `assets-src/banners/` **keeping the existing source filename** (listed in `scripts/compress-banners.mjs`), then run `pnpm build:banners` to regenerate the compressed `public/images/banners/*.webp` — don't hand-replace those. The output filenames are referenced in `src/components/three/OctahedronHero.tsx`, `src/components/house/HouseBanner.tsx`, *and* the preload tags in `index.html`, which must all stay in sync — tell Claude if you want a new filename so it updates all three.
- **Hero background:** replace `assets-src/hero/fractal-background-source.png`, then run `pnpm build:hero-bg` to regenerate the responsive variants in `public/images/hero/` — don't hand-replace them.

---

## Troubleshooting

**"I don't see my change in the browser."**
Make sure `pnpm dev` is running and you saved the file. Hard-refresh (Cmd-Shift-R). Confirm you're on the right route.

**"The site won't build / the dev server shows an error overlay."**
The edit likely broke TypeScript syntax (a stray quote or bracket — common in `houses.ts` descriptions). Paste the error to Claude and ask it to fix the file. `pnpm typecheck` confirms when it's clean.

**"The sitemap says I should find X but the file shows something else."**
The doc may be stale. Tell Claude: *"EDITING.md says I should find `[X]` in `[file]` but I see `[Y]`. Make the change anyway, and update EDITING.md if its entry is wrong."*

**"Claude changed something I didn't ask it to."**
Reply: *"Undo that. Make only the original change, don't modify anything else."* Uncommitted changes can always be reverted with `git checkout -- <file>`.

**"How do I check the mobile layout?"**
In the browser dev tools, toggle the device toolbar (Cmd-Opt-M in Chrome) and pick a ~375px-wide phone. The site is designed for phones first — always check this view before shipping.
