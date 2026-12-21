/**
 * Fractal contributors shown on /people.
 *
 * Edit this module to add or update someone, and keep entries A–Z by
 * display name (case-insensitive). `role` is the single
 * public headline (the source `website_role`). A role may link some of its
 * words with `[words](https://…)`, as in `Founder, [Cuties](https://…)`;
 * `contributorRoleParts` splits it for rendering. Link fields are optional
 * absolute URLs. `other` holds any extra links, one URL per entry; YouTube,
 * SoundCloud, and Spotify links there get their own logo. LinkedIn and GitHub
 * links are not shown on the site, so do not add them here.
 * `photo` is an optional square face photo in `public/images/people/`
 * (288px WebP, named after the person); without one the page shows initials.
 * Internal tracking (every role, classes, notes, semesters) is not stored.
 */

export interface Contributor {
  name: string;
  role: string;
  /** Square face photo under `public/images/people/`, as a site path. */
  photo?: string;
  twitter?: string;
  substack?: string;
  website?: string;
  instagram?: string;
  other?: readonly string[];
}

export interface ContributorRolePart {
  text: string;
  /** Present when this part of the role is a link. */
  href?: string;
}

const ROLE_LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

/** Split a role into plain and linked parts, in reading order. */
export function contributorRoleParts(role: string): ContributorRolePart[] {
  const parts: ContributorRolePart[] = [];
  let cursor = 0;
  for (const match of role.matchAll(ROLE_LINK)) {
    if (match.index > cursor) parts.push({ text: role.slice(cursor, match.index) });
    parts.push({ text: match[1], href: match[2] });
    cursor = match.index + match[0].length;
  }
  if (cursor < role.length) parts.push({ text: role.slice(cursor) });
  return parts;
}

/** The role as plain text, with link markup removed. */
export function contributorRoleText(role: string): string {
  return contributorRoleParts(role)
    .map((part) => part.text)
    .join("");
}

/** Up to two initials for the placeholder shown when there is no photo. */
export function contributorInitials(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** Which logo a link renders with on /people. */
export type ContributorLinkKind =
  | "x"
  | "substack"
  | "instagram"
  | "youtube"
  | "soundcloud"
  | "spotify"
  | "website";

export interface ContributorLink {
  /** Accessible name and tooltip; the visible mark is the `kind` logo. */
  label: string;
  href: string;
  kind: ContributorLinkKind;
}

const NAMED_LINKS = [
  ["twitter", "X", "x"],
  ["substack", "Substack", "substack"],
  ["website", "Website", "website"],
  ["instagram", "Instagram", "instagram"],
] as const;

/** Hosts in `other` that have their own logo; everything else is a website. */
const KNOWN_HOSTS: ReadonlyArray<
  readonly [RegExp, ContributorLinkKind, string]
> = [
  [/(^|\.)(x|twitter)\.com$/, "x", "X"],
  [/(^|\.)substack\.com$/, "substack", "Substack"],
  [/(^|\.)instagram\.com$/, "instagram", "Instagram"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube", "YouTube"],
  [/(^|\.)soundcloud\.com$/, "soundcloud", "SoundCloud"],
  [/(^|\.)spotify\.com$/, "spotify", "Spotify"],
];

function hostName(href: string): string | null {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function otherLink(href: string, used: Set<string>): ContributorLink {
  const host = hostName(href);
  const known = host ? KNOWN_HOSTS.find(([pattern]) => pattern.test(host)) : undefined;
  let label = known ? known[2] : host ?? "Link";
  if (used.has(label)) {
    try {
      const slug = new URL(href).pathname.split("/").filter(Boolean).pop();
      if (slug) label = `${label}/${decodeURIComponent(slug)}`;
    } catch {
      // Keep the plain label when the URL cannot be parsed.
    }
  }
  used.add(label);
  return { label, href, kind: known ? known[1] : "website" };
}

/** Public links for one contributor, in column order, skipping blanks. */
export function contributorLinks(person: Contributor): ContributorLink[] {
  const links: ContributorLink[] = [];
  const used = new Set<string>();
  for (const [key, label, kind] of NAMED_LINKS) {
    const href = person[key];
    if (!href) continue;
    links.push({ label, href, kind });
    used.add(label);
  }
  for (const href of person.other ?? []) {
    links.push(otherLink(href, used));
  }
  return links;
}

export const CONTRIBUTORS: readonly Contributor[] = [
  {
    name: "Aaron Williams",
    role: "Host, Fractal Brunch",
    photo: "/images/people/aaron-williams.webp",
    twitter: "https://x.com/aaaronwill",
    website: "https://awill.co/",
  },
  {
    name: "Akpanoluo Etteh",
    role: "Host, Data Salon",
    photo: "/images/people/akpanoluo-etteh.webp",
    substack: "https://akpanoluo.substack.com",
    instagram: "https://www.instagram.com/aktopus/",
  },
  {
    name: "Alejandro Pumarejo",
    role: "FractalU instructor, Short Stories: Formal Possibilities",
  },
  {
    name: "Alex Grin",
    role: "Co-founder, [Fractal Boston](https://fractal.boston/)",
    photo: "/images/people/alex-grin.webp",
    twitter: "https://x.com/grin_io",
    substack: "https://substack.com/@grin",
    website: "https://grin.io",
  },
  {
    name: "Alex Petralia",
    role: "FractalU instructor, SQL",
    photo: "/images/people/alex-petralia.webp",
    substack: "https://casewhenthen.substack.com/",
    website: "https://alexpetralia.com/",
  },
  {
    name: "Alex Pinheiro",
    role: "FractalU instructor, Poker Strategy",
    photo: "/images/people/alex-pinheiro.webp",
    website: "https://bayesianpoker.com/about/",
  },
  {
    name: "Alicia Botero",
    role: "Co-founder, FractalU",
    photo: "/images/people/alicia-botero.webp",
  },
  {
    name: "Allegra Rosenberg",
    role: "FractalU instructor, Intro to Genealogy",
    photo: "/images/people/allegra-rosenberg.webp",
    substack: "https://tchotchke.substack.com",
  },
  {
    name: "Allie Leilani Boenig",
    role: "FractalU instructor, At Play with Poetry; Identity-play",
    photo: "/images/people/allie-leilani-boenig.webp",
  },
  {
    name: "Andrew Blevins",
    role: "FractalU instructor, Writing Fiction; Play Studies; Vajrayana",
    photo: "/images/people/andrew-blevins.webp",
    twitter: "https://x.com/andrew0blevins",
    substack: "https://andrewblevins.substack.com/",
    website: "https://andrewshadeblevins.com/",
  },
  {
    name: "Andrew Rose",
    role: "Co-founder, Fractal",
    photo: "/images/people/andrew-rose.webp",
    twitter: "https://x.com/__drewface",
    substack: "https://andrewjrose.substack.com/",
  },
  {
    name: "Andrew Xu",
    role: "FractalU instructor, Introduction to AI",
  },
  {
    name: "Anna Gregor",
    role: "FractalU instructor, Introduction to Painting",
    photo: "/images/people/anna-gregor.webp",
    website: "https://www.atgregor.com/",
  },
  {
    name: "Anthony Castrio",
    role: "Host, Gardening on the Roof",
    photo: "/images/people/anthony-castrio.webp",
    twitter: "https://x.com/AnthonyCastrio",
    website: "https://castrio.me/",
  },
  {
    name: "Anthony Rusignuolo",
    role: "FractalU instructor, Land Is a Big Deal",
    photo: "/images/people/anthony-rusignuolo.webp",
  },
  {
    name: "Arnav Sood",
    role: "FractalU instructor, Computational and Behavioral Economics; Build a Poker AI Bot",
    photo: "/images/people/arnav-sood.webp",
    website: "https://arnavsood.com",
  },
  {
    name: "Atin Woodard",
    role: "Host, Context Engineering Guild of NYC",
    photo: "/images/people/atin-woodard.webp",
    twitter: "https://x.com/___atin___",
  },
  {
    name: "Bea",
    role: "FractalU instructor, Intro to Montessori",
    photo: "/images/people/bea.webp",
    twitter: "https://x.com/babieswithb",
  },
  {
    name: "Ben Orenstein",
    role: "Co-founder, [Fractal Boston](https://fractal.boston/)",
    photo: "/images/people/ben-orenstein.webp",
    twitter: "https://x.com/r00k",
    substack: "https://substack.com/@benorenstein",
    website: "https://ben.net",
  },
  {
    name: "Brendan Donovan",
    role: "FractalU instructor, Music Producers’ Workshop",
  },
  {
    name: "Brian Kateman",
    role: "FractalU instructor, How to Make Things Happen",
    photo: "/images/people/brian-kateman.webp",
  },
  {
    name: "Bridget MacAvoy",
    role: "FractalU instructor, Poetry Through Persona",
    photo: "/images/people/bridget-macavoy.webp",
    twitter: "https://x.com/personarotator",
  },
  {
    name: "Brooks Flannery",
    role: "FractalU instructor, Brazilian Jiu Jitsu",
    photo: "/images/people/brooks-flannery.webp",
  },
  {
    name: "Cece Pizzarelli",
    role: "Photographer, 2024",
    photo: "/images/people/cece-pizzarelli.webp",
  },
  {
    name: "Chandiran Dhukkaram",
    role: "Host, SideQuest IRL",
    photo: "/images/people/chandiran-dhukkaram.webp",
    twitter: "https://x.com/patxnoir",
  },
  {
    name: "Chiara Gerosa",
    role: "Co-founder, [Fractal Geneva](https://fractalgva.ch/)",
    photo: "/images/people/chiara-gerosa.webp",
    twitter: "https://x.com/chiaragerosa",
    substack: "https://notquitechiara.substack.com/",
  },
  {
    name: "Chris Kroenke",
    role: "FractalU instructor, LLMs in Practice",
    photo: "/images/people/chris-kroenke.webp",
    twitter: "https://x.com/chrislck_",
    website: "https://enzokro.dev/",
  },
  {
    name: "Christian Mortensen",
    role: "FractalU instructor, Unconscious Mind Journey; Drum Circle",
    photo: "/images/people/christian-mortensen.webp",
    website: "https://theactualizedalien.com/",
  },
  {
    name: "Christine Shiba",
    role: "Founder, [Cuties](https://cuties.app/community/fractal/directory)",
    photo: "/images/people/christine-shiba.webp",
    twitter: "https://x.com/christineist",
    substack: "https://christineist.substack.com/p/my-talking-points",
    website: "https://docs.google.com/document/d/1zl33fxKigWN4Hd1AWOxopuvzQZfPpMUwGTLbB07dXzU/edit?usp=sharing",
    other: ["https://www.youtube.com/@christineist/"],
  },
  {
    name: "Clara Wiest",
    role: "FractalU instructor, Intuitive Movement",
    photo: "/images/people/clara-wiest.webp",
    website: "https://www.clarawiest.com/",
    instagram: "https://www.instagram.com/clarawiest/",
  },
  {
    name: "Crystal Duan",
    role: "FractalU instructor, Improv Writing Labs",
    photo: "/images/people/crystal-duan.webp",
    twitter: "https://x.com/crystalxduan",
    substack: "https://crystalxduan.substack.com/",
  },
  {
    name: "Dagny Miller",
    role: "FractalU instructor, Tango",
    photo: "/images/people/dagny-miller.webp",
    website: "https://www.dagnymiller.com/",
    other: ["https://www.gothamtango.com/dagnyeran"],
  },
  {
    name: "Daniel Golliher",
    role: "Founder, Maximum New York",
    photo: "/images/people/daniel-golliher.webp",
    twitter: "https://x.com/danielgolliher",
    website: "https://danielgolliher.com/",
    instagram: "https://www.instagram.com/danielgolliher/",
    other: ["https://www.maximumnewyork.com/"],
  },
  {
    name: "Daniel Wu",
    role: "FractalU instructor, AI Research Lab",
    photo: "/images/people/daniel-wu.webp",
    substack: "https://danjwu.substack.com/",
    website: "https://danjwu.com/",
    other: ["https://scholar.google.com/citations?user=xG9IFH8AAAAJ&hl=en"],
  },
  {
    name: "David Shimel",
    role: "Instructor, Fractal Bootcamp",
    photo: "/images/people/david-shimel.webp",
    twitter: "https://x.com/davidshimel",
    website: "http://davidshimel.com",
    instagram: "https://instagram.com/davidshimel",
    other: ["https://www.youtube.com/davidshimel", "https://soundcloud.com/fvn-stvff", "https://open.spotify.com/artist/6RD5KbCKJe6q1eZnsozWWl"],
  },
  {
    name: "Derek Razo",
    role: "Sales Coach, Fractal Accelerator",
    photo: "/images/people/derek-razo.webp",
  },
  {
    name: "Dorothy Ren",
    role: "Host, Lovelace Labs",
    photo: "/images/people/dorothy-ren.webp",
    twitter: "https://x.com/dorothyxren",
    website: "https://www.dorothyren.com/",
  },
  {
    name: "Elena Navarrete",
    role: "Founder, [Close Reading NYC](https://www.closereadingnyc.com/)",
    photo: "/images/people/elena-navarrete.webp",
    substack: "https://closereadingnyc.substack.com/",
    website: "https://closereadingnyc.com/",
  },
  {
    name: "Eran Polat",
    role: "FractalU instructor, Tango",
    photo: "/images/people/eran-polat.webp",
    website: "http://www.eranpolat.com/",
    other: ["https://www.gothamtango.com/dagnyeran"],
  },
  {
    name: "Eric Bayless-Hall",
    role: "FractalU instructor, Introduction to Philosophy",
    photo: "/images/people/eric-baylesshall.webp",
  },
  {
    name: "Eric Lee",
    role: "FractalU instructor, Freestyle Cooking",
  },
  {
    name: "Exa Viera",
    role: "FractalU instructor, How to Write a Novel",
    photo: "/images/people/exa-viera.webp",
  },
  {
    name: "Francisco Carvalho (Xiq)",
    role: "Host, AI for Collective Sensemaking Unconference; [Community Archive](https://www.community-archive.org/) Hackathon",
    photo: "/images/people/francisco-carvalho.webp",
    twitter: "https://x.com/exgenesis",
    website: "https://francisco.garden/",
  },
  {
    name: "Han Murphy",
    role: "FractalU instructor, Generative Poetry",
    photo: "/images/people/han-murphy.webp",
  },
  {
    name: "Ian Fisher",
    role: "FractalU instructor, Systems Programming",
    photo: "/images/people/ian-fisher.webp",
    website: "https://iafisher.com/",
  },
  {
    name: "Ian Howe",
    role: "FractalU instructor, Get Actualized!",
    photo: "/images/people/ian-howe.webp",
    substack: "https://ianhowe.substack.com/",
    website: "https://ihowe.com",
    instagram: "https://instagram.com/defnotacactus",
  },
  {
    name: "Isaac Rose-Berman",
    role: "FractalU instructor, Optimal Decision Making in Gambling and Life",
    photo: "/images/people/isaac-roseberman.webp",
    twitter: "https://x.com/roundrobin42",
    substack: "https://howgamblingworks.substack.com",
    website: "https://www.isaacroseberman.com",
  },
  {
    name: "Ivy Zhang",
    role: "FractalU instructor, Intro to Evolutionary Computation",
    photo: "/images/people/ivy-zhang.webp",
    twitter: "https://x.com/_ivyzhang",
    website: "https://ivyzhang.me",
  },
  {
    name: "Jake Zegil",
    role: "Co-founder, Fractal Bootcamp",
    photo: "/images/people/jake-zegil.webp",
    twitter: "https://x.com/JakeZegil",
  },
  {
    name: "Jakob Wolski (Kuba)",
    role: "FractalU instructor, Humans at Play",
    photo: "/images/people/jakob-wolski.webp",
    website: "https://www.humanatplay.com",
  },
  {
    name: "James Hunt",
    role: "FractalU instructor, Urban Gardening",
  },
  {
    name: "Jeff Horal",
    role: "FractalU instructor, Blender and 3D Printing",
  },
  {
    name: "Jesse Evers",
    role: "FractalU instructor, Motorcycle Repair",
    photo: "/images/people/jesse-evers.webp",
    twitter: "https://x.com/_jlevers",
    website: "https://www.jesseevers.com/",
  },
  {
    name: "Jessica Wang",
    role: "FractalU instructor, Street Dance",
    photo: "/images/people/jessica-wang.webp",
  },
  {
    name: "Jianing Zhao",
    role: "FractalU instructor, Parkour",
  },
  {
    name: "Jina Zhao",
    role: "FractalU instructor, Intro to Filmmaking",
    photo: "/images/people/jina-zhao.webp",
    twitter: "https://x.com/beana_tweets",
    website: "https://jinazhao.com/",
  },
  {
    name: "Jocelyn Orante",
    role: "FractalU instructor, Transform Your Space: Interior Design Sprint",
    photo: "/images/people/jocelyn-orante.webp",
    substack: "https://joceorante.substack.com",
    website: "https://www.jocelynorante.com",
  },
  {
    name: "Joe Pisano",
    role: "Facilities manager, Fractal Campus",
    photo: "/images/people/joe-pisano.webp",
  },
  {
    name: "Julianna Roberts",
    role: "Designer, FractalNYC.com",
    photo: "/images/people/julianna-roberts.webp",
    twitter: "https://x.com/jannaaar",
    website: "https://juliannaroberts.com",
  },
  {
    name: "Julianne Lefelhocz",
    role: "FractalU instructor, Making a Lamp; How to Make a Planter",
    photo: "/images/people/julianne-lefelhocz.webp",
    website: "https://www.juliannemakes.com/",
    instagram: "https://www.instagram.com/julianne_makes/",
  },
  {
    name: "JY Lee",
    role: "FractalU instructor, Creative Vibecoding",
    photo: "/images/people/jy-lee.webp",
    twitter: "https://x.com/JyleeRahman",
    website: "https://www.jeongyoon.com/",
  },
  {
    name: "Kai Geffen",
    role: "Host, Celestial Card Game Tournament",
    photo: "/images/people/kai-geffen.webp",
    twitter: "https://x.com/kai_geffen",
    website: "https://kaigeffen.com",
  },
  {
    name: "Kez Knopp",
    role: "FractalU instructor, Relational Repair",
  },
  {
    name: "Konrad Seifert",
    role: "Co-founder, [Fractal Geneva](https://fractalgva.ch/)",
    photo: "/images/people/konrad-seifert.webp",
    twitter: "https://x.com/praeterproptr",
    substack: "https://konradseifert.substack.com/",
    website: "https://konrads.link",
  },
  {
    name: "Kshitij Lauria",
    role: "FractalU instructor, Indian Improvisational Cooking",
    photo: "/images/people/kshitij-lauria.webp",
    twitter: "https://x.com/keeshlauria",
    substack: "https://indiancooking.substack.com/",
  },
  {
    name: "Kyle Barnes",
    role: "FractalU instructor, Becoming Creature",
    website: "https://www.kylebarn.es",
    other: ["https://buttondown.com/moon-bulletin/archive/"],
  },
  {
    name: "Laeo Crnkovic-Rubsamen",
    role: "FractalU instructor, Constitutional Law",
    photo: "/images/people/laeo-crnkovicrubsamen.webp",
    twitter: "https://x.com/laeo_cr",
    website: "https://laeo.net",
  },
  {
    name: "Layla Al Ammari",
    role: "FractalU instructor, Sketchbook Basics",
    photo: "/images/people/layla-al-ammari.webp",
  },
  {
    name: "Leo O’Brien",
    role: "FractalU instructor, How to Write a Novel",
  },
  {
    name: "Liam Duffy",
    role: "Co-founder, Fractal Accelerator",
    photo: "/images/people/liam-duffy.webp",
    twitter: "https://x.com/liamdanielduffy",
  },
  {
    name: "Liam Rosen",
    role: "Head of Operations, Fractal Campus, 2024",
    photo: "/images/people/liam-rosen.webp",
    twitter: "https://x.com/Liface",
    website: "https://liamrosen.com/",
  },
  {
    name: "Lukas Steinbock",
    role: "FractalU instructor, US Health Insurance 101",
    photo: "/images/people/lukas-steinbock.webp",
    twitter: "https://x.com/lukassteinbock",
    substack: "https://thetakeoff.substack.com",
  },
  {
    name: "Madeline Griswold",
    role: "FractalU instructor, Launching a Tech Product from 0 to 1",
    photo: "/images/people/madeline-griswold.webp",
    twitter: "https://x.com/MadelineGris",
    website: "https://madelinegriswold.com",
  },
  {
    name: "Madhu Sriram",
    role: "Co-founder, FractalU",
    photo: "/images/people/madhu-sriram.webp",
    twitter: "https://x.com/madhu___s",
    substack: "https://madhuu.substack.com/",
    website: "https://madhusriram.com/",
  },
  {
    name: "Mark Estefanos",
    role: "Videographer",
    photo: "/images/people/mark-estefanos.webp",
    twitter: "https://x.com/MarkEstefanos",
    website: "https://markestefanos.com/",
  },
  {
    name: "Maryann Bell",
    role: "Host, Claude Squad",
    photo: "/images/people/maryann-bell.webp",
    twitter: "https://x.com/maremarebell",
    instagram: "https://www.instagram.com/maremarebell",
  },
  {
    name: "Mason Melead",
    role: "FractalU steward, 2026",
    photo: "/images/people/mason-melead.webp",
    twitter: "https://x.com/wigglybone",
    website: "https://masonmelead.com/",
  },
  {
    name: "Max Chiswick",
    role: "FractalU instructor, Optimal Decision Making in Gambling and Life",
    photo: "/images/people/max-chiswick.webp",
  },
  {
    name: "Max Nichols",
    role: "FractalU instructor, Economics of Community",
    photo: "/images/people/max-nichols.webp",
  },
  {
    name: "Maya Pandurangan",
    role: "FractalU instructor, Freeform Crochet",
    photo: "/images/people/maya-pandurangan.webp",
  },
  {
    name: "Mel Brand",
    role: "FractalU instructor, Making a Lamp; How to Make a Planter",
    photo: "/images/people/mel-brand.webp",
  },
  {
    name: "Mercer Shavelson",
    role: "FractalU instructor, Relational Mindfulness",
    photo: "/images/people/mercer-shavelson.webp",
    website: "https://mercershavelson.bandcamp.com/",
  },
  {
    name: "Michael Tong",
    role: "FractalU instructor, Dhamma Dance",
    photo: "/images/people/michael-tong.webp",
    website: "https://michael.gift/",
  },
  {
    name: "Michael Weston",
    role: "FractalU instructor, Learning Martial Architecture; Applied Taijiquan",
  },
  {
    name: "Mike Saint-Antoine",
    role: "FractalU instructor, Computational Biology",
    photo: "/images/people/mike-saintantoine.webp",
    twitter: "https://x.com/mike20731",
    substack: "https://www.mikesblog.net/",
    website: "http://mikesaint-antoine.com/",
    other: ["https://www.youtube.com/c/mikesaint-antoine"],
  },
  {
    name: "Ms. G",
    role: "FractalU instructor, Radio Production",
    photo: "/images/people/ms-g.webp",
    twitter: "https://x.com/pragueyerrr",
  },
  {
    name: "Olivia Tai",
    role: "FractalU instructor, Play Studies",
    photo: "/images/people/olivia-tai.webp",
    website: "https://oliviatai.com/",
  },
  {
    name: "Paris Mitton",
    role: "Instructor, Fractal Bootcamp",
    photo: "/images/people/paris-mitton.webp",
  },
  {
    name: "Parth Agrawal",
    role: "Host, HCI Club",
    photo: "/images/people/parth-agrawal.webp",
    twitter: "https://x.com/mr_samosaman",
    substack: "https://substack.com/@mrsamosa",
    website: "https://parth.ing",
  },
  {
    name: "Pavitthra Pandurangan",
    role: "FractalU instructor, Serious Comedy",
    photo: "/images/people/pavitthra-pandurangan.webp",
    twitter: "https://x.com/pav_light",
    substack: "https://chaosophia.substack.com",
    website: "https://pavitthra.com",
  },
  {
    name: "Priya Rose",
    role: "Co-founder, Fractal",
    photo: "/images/people/priya-rose.webp",
    twitter: "https://x.com/Prigoose",
    substack: "https://prigoose.substack.com/",
  },
  {
    name: "Regan Ferrell",
    role: "FractalU instructor, Mission-Driven Money",
    photo: "/images/people/regan-ferrell.webp",
  },
  {
    name: "Ricki Heicklen",
    role: "FractalU instructor, Quantitative Trading Bootcamp",
    photo: "/images/people/ricki-heicklen.webp",
    twitter: "https://x.com/tradegal_",
    substack: "https://bayesshammai.substack.com",
  },
  {
    name: "Robert Hart",
    role: "FractalU instructor, Singing from Shy to Fly",
    photo: "/images/people/robert-hart.webp",
    twitter: "https://x.com/puheenix",
    website: "https://hartphoenix.com/",
  },
  {
    name: "Roger’s Bacon",
    role: "FractalU instructor, Science Lab 101",
    twitter: "https://x.com/RogersBacon1",
    substack: "https://www.secretorum.life/",
  },
  {
    name: "Ron Turetzky",
    role: "FractalU instructor, Design an Agrarian Industrial Commune",
    twitter: "https://x.com/RonTuretzky",
    website: "https://www.communet.xyz/",
  },
  {
    name: "Sam Andrews",
    role: "FractalU instructor, Transform Your Space: Interior Design Sprint",
    photo: "/images/people/sam-andrews.webp",
    twitter: "https://x.com/_samand_",
    substack: "https://analogsam.substack.com",
    website: "https://samantha-andrews.com",
    other: ["https://www.youtube.com/@SamanthaAndrews"],
  },
  {
    name: "Samson Zhilyaev",
    role: "FractalU instructor, Exploring Bodywork",
    photo: "/images/people/samson-zhilyaev.webp",
  },
  {
    name: "Sara Cunningham",
    role: "FractalU instructor, Flash Fiction",
    photo: "/images/people/sara-cunningham.webp",
    website: "https://sarakaplancunningham.com/",
  },
  {
    name: "Sarah Guan",
    role: "FractalU instructor, Worldbuilding",
    photo: "/images/people/sarah-guan.webp",
    twitter: "https://x.com/Sarah_Guan",
    instagram: "https://www.instagram.com/a_cloud_poet/",
  },
  {
    name: "Sasha Manu",
    role: "FractalU instructor, Buddhist Theory and Practice",
    photo: "/images/people/sasha-manu.webp",
    substack: "https://apsis.substack.com/",
    website: "https://www.sashamanu.com/",
  },
  {
    name: "Sebastian Hodge",
    role: "Muralist, Fractal Campus",
    photo: "/images/people/sebastian-hodge.webp",
    website: "https://sebastiancooperhodge.com",
    instagram: "https://www.instagram.com/sebastianhodge",
  },
  {
    name: "Shantanu Bala",
    role: "FractalU instructor, Electronics 101",
    photo: "/images/people/shantanu-bala.webp",
  },
  {
    name: "Shanthi Soans",
    role: "FractalU instructor, Design an Agrarian Industrial Commune",
    photo: "/images/people/shanthi-soans.webp",
    twitter: "https://x.com/evodevotee",
  },
  {
    name: "Shubham Chandel",
    role: "FractalU instructor, Frontier Language Models",
    photo: "/images/people/shubham-chandel.webp",
    twitter: "https://x.com/sksq96",
    website: "https://shubham.lol/",
  },
  {
    name: "Stephen Thomas",
    role: "FractalU instructor, Rewrite Your Personal Narrative; Social Climbers",
    photo: "/images/people/stephen-thomas.webp",
    substack: "https://substack.com/@stephenthomaswriter",
    website: "https://stephenthomaswriter.com/",
  },
  {
    name: "Stephen Webster",
    role: "Host, Bible and Classics Reading Group",
    photo: "/images/people/stephen-webster.webp",
  },
  {
    name: "Sue Morrison",
    role: "FractalU instructor, Clown Through Mask",
    photo: "/images/people/sue-morrison.webp",
  },
  {
    name: "Surya Raghavendran",
    role: "FractalU instructor, Mathematics of Music",
    photo: "/images/people/surya-raghavendran.webp",
  },
  {
    name: "Swarnim Kalbande",
    role: "FractalU instructor, Mathematical Thinking",
    photo: "/images/people/swarnim-kalbande.webp",
  },
  {
    name: "Taco Belle",
    role: "FractalU instructor, Communication, Conflict, and Reality",
    twitter: "https://x.com/animalologist",
  },
  {
    name: "Tina He",
    role: "Host, SideQuest IRL",
    photo: "/images/people/tina-he.webp",
    website: "https://tina-he.com",
  },
  {
    name: "Tyler Alterman",
    role: "Co-founder, FractalU",
    photo: "/images/people/tyler-alterman.webp",
    twitter: "https://x.com/TylerAlterman",
    website: "https://tyleralterman.com/",
  },
  {
    name: "Ulysse Pence",
    role: "Host, Fractal Brunch",
    photo: "/images/people/ulysse-pence.webp",
    twitter: "https://x.com/ulyssepence",
    website: "https://ulyssepence.com",
  },
  {
    name: "Ulysses Chuang",
    role: "Co-founder, [Merlin’s Place](https://supernuclear.substack.com/p/case-study-merlins-place)",
    photo: "/images/people/ulysses-chuang.webp",
    substack: "https://ulyart.substack.com/",
    website: "http://www.ulysseschuang.com/",
  },
  {
    name: "Vangeline",
    role: "FractalU instructor, Butoh",
    photo: "/images/people/vangeline.webp",
    website: "https://www.vangeline.com/",
  },
  {
    name: "Zachary Stamp",
    role: "FractalU instructor, Bardic Arts",
  },
  {
    name: "Zachary Stephens",
    role: "FractalU instructor, Intelligent Partner Training",
  },
  {
    name: "Zu Shi",
    role: "Co-founder, [Merlin’s Place](https://supernuclear.substack.com/p/case-study-merlins-place)",
    photo: "/images/people/zu-shi.webp",
    twitter: "https://x.com/__zushi",
    substack: "https://substack.com/@zushi",
  },
];
