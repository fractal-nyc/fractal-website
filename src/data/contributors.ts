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
 * Internal tracking (every role, classes, notes, semesters) is not stored.
 */

export interface Contributor {
  name: string;
  role: string;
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
    twitter: "https://x.com/aaaronwill",
    website: "https://awill.co/",
  },
  {
    name: "Alejandro Pumarejo",
    role: "FractalU instructor, Short Stories: Formal Possibilities",
  },
  {
    name: "Alex Petralia",
    role: "FractalU instructor, SQL",
    substack: "https://casewhenthen.substack.com/",
    website: "https://alexpetralia.com/",
  },
  {
    name: "Alex Pinheiro",
    role: "FractalU instructor, Poker Strategy",
    website: "https://bayesianpoker.com/about/",
  },
  {
    name: "Alicia Botero",
    role: "Co-founder, FractalU",
  },
  {
    name: "Allegra Rosenberg",
    role: "FractalU instructor, Intro to Genealogy",
    substack: "https://tchotchke.substack.com",
  },
  {
    name: "Allie Leilani Boenig",
    role: "FractalU instructor, At Play with Poetry; Identity-play",
  },
  {
    name: "Andrew Blevins",
    role: "FractalU instructor, Writing Fiction; Play Studies; Vajrayana",
    twitter: "https://x.com/andrew0blevins",
    substack: "https://andrewblevins.substack.com/",
    website: "https://andrewshadeblevins.com/",
  },
  {
    name: "Andrew Rose",
    role: "Co-founder, Fractal",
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
    website: "https://www.atgregor.com/",
  },
  {
    name: "Anthony Castrio",
    role: "Host, Gardening on the Roof",
    twitter: "https://x.com/AnthonyCastrio",
    website: "https://castrio.me/",
  },
  {
    name: "Anthony Rusignuolo",
    role: "FractalU instructor, Land Is a Big Deal",
  },
  {
    name: "Arnav Sood",
    role: "FractalU instructor, Computational and Behavioral Economics; Build a Poker AI Bot",
    website: "https://arnavsood.com",
  },
  {
    name: "Atin Woodard",
    role: "Host, Context Engineering Guild of NYC",
    twitter: "https://x.com/___atin___",
  },
  {
    name: "Bea",
    role: "FractalU instructor, Intro to Montessori",
    twitter: "https://x.com/babieswithb",
  },
  {
    name: "Brendan Donovan",
    role: "FractalU instructor, Music Producers’ Workshop",
  },
  {
    name: "Brian Kateman",
    role: "FractalU instructor, How to Make Things Happen",
  },
  {
    name: "Bridget MacAvoy",
    role: "FractalU instructor, Poetry Through Persona",
    twitter: "https://x.com/personarotator",
  },
  {
    name: "Brooks Flannery",
    role: "FractalU instructor, Brazilian Jiu Jitsu",
  },
  {
    name: "Cece Pizzarelli",
    role: "Photographer, 2024",
  },
  {
    name: "Chandiran Dhukkaram",
    role: "Host, SideQuest IRL",
    twitter: "https://x.com/patxnoir",
  },
  {
    name: "Chris Kroenke",
    role: "FractalU instructor, LLMs in Practice",
    twitter: "https://x.com/chrislck_",
    website: "https://enzokro.dev/",
  },
  {
    name: "Christian Mortensen",
    role: "FractalU instructor, Unconscious Mind Journey; Drum Circle",
    website: "https://theactualizedalien.com/",
  },
  {
    name: "Christine Shiba",
    role: "Founder, [Cuties](https://cuties.app/community/fractal/directory)",
    twitter: "https://x.com/christineist",
    substack: "https://christineist.substack.com/p/my-talking-points",
    website: "https://docs.google.com/document/d/1zl33fxKigWN4Hd1AWOxopuvzQZfPpMUwGTLbB07dXzU/edit?usp=sharing",
    other: ["https://www.youtube.com/@christineist/"],
  },
  {
    name: "Clara Wiest",
    role: "FractalU instructor, Intuitive Movement",
    website: "https://www.clarawiest.com/",
    instagram: "https://www.instagram.com/clarawiest/",
  },
  {
    name: "Crystal Duan",
    role: "FractalU instructor, Improv Editing Lab; Improv Writing Lab; Jungian Writing Lab",
    twitter: "https://x.com/crystalxduan",
    substack: "https://crystalxduan.substack.com/",
  },
  {
    name: "Dagny Miller",
    role: "FractalU instructor, Tango",
    website: "https://www.dagnymiller.com/",
    other: ["https://www.gothamtango.com/dagnyeran"],
  },
  {
    name: "Daniel Golliher",
    role: "Founder, Maximum New York",
    twitter: "https://x.com/danielgolliher",
    website: "https://danielgolliher.com/",
    instagram: "https://www.instagram.com/danielgolliher/",
    other: ["https://www.maximumnewyork.com/"],
  },
  {
    name: "Daniel Wu",
    role: "FractalU instructor, AI Research Lab",
    substack: "https://danjwu.substack.com/",
    website: "https://danjwu.com/",
    other: ["https://scholar.google.com/citations?user=xG9IFH8AAAAJ&hl=en"],
  },
  {
    name: "David Shimel",
    role: "Instructor, Fractal Bootcamp",
    twitter: "https://x.com/davidshimel",
    website: "http://davidshimel.com",
    instagram: "https://instagram.com/davidshimel",
    other: ["https://www.youtube.com/davidshimel", "https://soundcloud.com/fvn-stvff", "https://open.spotify.com/artist/6RD5KbCKJe6q1eZnsozWWl"],
  },
  {
    name: "Dorothy Ren",
    role: "Host, Lovelace Labs",
    twitter: "https://x.com/dorothyxren",
    website: "https://www.dorothyren.com/",
  },
  {
    name: "Elena Navarrete",
    role: "FractalU instructor, Literature",
    substack: "https://closereadingnyc.substack.com/",
    website: "https://closereadingnyc.com/",
  },
  {
    name: "Eran Polat",
    role: "FractalU instructor, Tango",
    website: "http://www.eranpolat.com/",
    other: ["https://www.gothamtango.com/dagnyeran"],
  },
  {
    name: "Eric Bayless-Hall",
    role: "FractalU instructor, Introduction to Philosophy",
  },
  {
    name: "Eric Lee",
    role: "FractalU instructor, Freestyle Cooking",
  },
  {
    name: "Exa Viera",
    role: "FractalU instructor, How to Write a Novel",
  },
  {
    name: "Francisco Carvalho (Xiq)",
    role: "Host, AI for Collective Sensemaking Unconference; [Community Archive](https://www.community-archive.org/) Hackathon",
    twitter: "https://x.com/exgenesis",
    website: "https://francisco.garden/",
  },
  {
    name: "Han Murphy",
    role: "FractalU instructor, Generative Poetry",
  },
  {
    name: "Ian Fisher",
    role: "FractalU instructor, Systems Programming",
    website: "https://iafisher.com/",
  },
  {
    name: "Ian Howe",
    role: "FractalU instructor, Get Actualized!",
    substack: "https://ianhowe.substack.com/",
    website: "https://ihowe.com",
    instagram: "https://instagram.com/defnotacactus",
  },
  {
    name: "Isaac Rose-Berman",
    role: "FractalU instructor, Optimal Decision Making in Gambling and Life",
    twitter: "https://x.com/roundrobin42",
    substack: "https://howgamblingworks.substack.com",
    website: "https://www.isaacroseberman.com",
  },
  {
    name: "Ivy Zhang",
    role: "FractalU instructor, Intro to Evolutionary Computation",
    twitter: "https://x.com/_ivyzhang",
    website: "https://ivyzhang.me",
  },
  {
    name: "Jake Zegil",
    role: "Co-founder, Fractal Bootcamp",
    twitter: "https://x.com/JakeZegil",
  },
  {
    name: "Jakob Wolski (Kuba)",
    role: "FractalU instructor, Humans at Play",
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
    twitter: "https://x.com/_jlevers",
    website: "https://www.jesseevers.com/",
  },
  {
    name: "Jessica Wang",
    role: "FractalU instructor, Street Dance",
  },
  {
    name: "Jianing Zhao",
    role: "FractalU instructor, Parkour",
  },
  {
    name: "Jina Zhao",
    role: "FractalU instructor, Intro to Filmmaking",
    twitter: "https://x.com/beana_tweets",
    website: "https://jinazhao.com/",
  },
  {
    name: "Jocelyn Orante",
    role: "FractalU instructor, Transform Your Space: Interior Design Sprint",
    substack: "https://joceorante.substack.com",
    website: "https://www.jocelynorante.com",
    instagram: "https://www.instagram.com/jocemakes",
  },
  {
    name: "Julianna Roberts",
    role: "Designer, FractalNYC.com",
    twitter: "https://x.com/jannaaar",
    website: "https://juliannaroberts.com",
  },
  {
    name: "Julianne Lefelhocz",
    role: "FractalU instructor, Making a Lamp; How to Make a Planter",
    website: "https://www.juliannemakes.com/",
    instagram: "https://www.instagram.com/julianne_makes/",
  },
  {
    name: "JY Lee",
    role: "FractalU instructor, Creative Vibecoding",
    twitter: "https://x.com/JyleeRahman",
    website: "https://www.jeongyoon.com/",
  },
  {
    name: "Kai Geffen",
    role: "Host, Celestial Card Game Tournament",
    twitter: "https://x.com/kai_geffen",
    website: "https://kaigeffen.com",
  },
  {
    name: "Kez Knopp",
    role: "FractalU instructor, Relational Repair",
  },
  {
    name: "Kshitij Lauria",
    role: "FractalU instructor, Indian Improvisational Cooking",
    twitter: "https://x.com/keeshlauria",
    substack: "https://indiancooking.substack.com/",
  },
  {
    name: "Kyle Barnes",
    role: "FractalU instructor, Becoming Creature",
    website: "https://www.kylebarn.es",
    other: ["https://buttondown.com/moon-bulletin"],
  },
  {
    name: "Laeo Crnkovic-Rubsamen",
    role: "FractalU instructor, Constitutional Law",
    twitter: "https://x.com/laeo_cr",
    website: "https://laeo.net",
  },
  {
    name: "Layla Al Ammari",
    role: "FractalU instructor, Sketchbook Basics",
  },
  {
    name: "Leo O’Brien",
    role: "FractalU instructor, How to Write a Novel",
  },
  {
    name: "Liam Duffy",
    role: "Co-founder, Fractal Accelerator",
    twitter: "https://x.com/liamdanielduffy",
  },
  {
    name: "Liam Rosen",
    role: "Head of Operations, Fractal Campus, 2024",
    twitter: "https://x.com/Liface",
    website: "https://liamrosen.com/",
  },
  {
    name: "Lukas Steinbock",
    role: "FractalU instructor, US Health Insurance 101",
    twitter: "https://x.com/lukassteinbock",
    substack: "https://thetakeoff.substack.com",
  },
  {
    name: "Madeline Griswold",
    role: "FractalU instructor, Launching a Tech Product from 0 to 1",
    twitter: "https://x.com/MadelineGris",
    website: "https://madelinegriswold.com",
  },
  {
    name: "Madhu Sriram",
    role: "Co-founder, FractalU",
    twitter: "https://x.com/madhu___s",
    substack: "https://madhuu.substack.com/",
    website: "https://madhusriram.com/",
  },
  {
    name: "Mark Estefanos",
    role: "Videographer",
    twitter: "https://x.com/MarkEstefanos",
    website: "https://markestefanos.com/",
  },
  {
    name: "Maryann Bell",
    role: "Host, Claude Squad",
    twitter: "https://x.com/maremarebell",
    instagram: "https://www.instagram.com/maremarebell",
  },
  {
    name: "Mason Melead",
    role: "FractalU steward, 2026",
    twitter: "https://x.com/wigglybone",
    website: "https://masonmelead.com/",
  },
  {
    name: "Max Chiswick",
    role: "FractalU instructor, Optimal Decision Making in Gambling and Life",
  },
  {
    name: "Max Nichols",
    role: "FractalU instructor, Economics of Community",
  },
  {
    name: "Maya Pandurangan",
    role: "FractalU instructor, Freeform Crochet",
  },
  {
    name: "Mel Brand",
    role: "FractalU instructor, Making a Lamp; How to Make a Planter",
  },
  {
    name: "Mercer Shavelson",
    role: "FractalU instructor, Relational Mindfulness",
    website: "https://mercershavelson.bandcamp.com/",
  },
  {
    name: "Michael Tong",
    role: "FractalU instructor, Dhamma Dance",
    website: "https://michael.gift/",
  },
  {
    name: "Michael Weston",
    role: "FractalU instructor, Learning Martial Architecture; Applied Taijiquan",
  },
  {
    name: "Mike Saint-Antoine",
    role: "FractalU instructor, Computational Biology",
    twitter: "https://x.com/mike20731",
    substack: "https://www.mikesblog.net/",
    website: "http://mikesaint-antoine.com/",
    other: ["https://www.youtube.com/c/mikesaint-antoine"],
  },
  {
    name: "Ms. G",
    role: "FractalU instructor, Radio Production",
    twitter: "https://x.com/pragueyerrr",
  },
  {
    name: "Olivia Tai",
    role: "FractalU instructor, Play Studies",
    website: "https://oliviatai.com/",
  },
  {
    name: "Paris Mitton",
    role: "Instructor, Fractal Bootcamp",
  },
  {
    name: "Parth Agrawal",
    role: "Host, HCI Club",
    twitter: "https://x.com/mr_samosaman",
    substack: "https://substack.com/@mrsamosa",
    website: "https://parth.ing",
  },
  {
    name: "Pavitthra Pandurangan",
    role: "FractalU instructor, Serious Comedy",
    twitter: "https://x.com/pav_light",
    substack: "https://chaosophia.substack.com",
    website: "https://pavitthra.com",
  },
  {
    name: "Priya Rose",
    role: "Co-founder, Fractal",
    twitter: "https://x.com/Prigoose",
    substack: "https://prigoose.substack.com/",
  },
  {
    name: "Regan Ferrell",
    role: "FractalU instructor, Mission-Driven Money",
  },
  {
    name: "Ricki Heicklen",
    role: "FractalU instructor, Quantitative Trading Bootcamp",
    twitter: "https://x.com/tradegal_",
    substack: "https://bayesshammai.substack.com",
  },
  {
    name: "Robert Hart",
    role: "FractalU instructor, Singing from Shy to Fly",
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
    twitter: "https://x.com/_samand_",
    substack: "https://analogsam.substack.com",
    website: "https://samantha-andrews.com",
    other: [
      "https://www.youtube.com/@SamanthaAndrews",
      "https://buttondown.com/samantha-andrews",
    ],
  },
  {
    name: "Samson Zhilyaev",
    role: "FractalU instructor, Exploring Bodywork",
  },
  {
    name: "Sara Cunningham",
    role: "FractalU instructor, Flash Fiction",
    website: "https://sarakaplancunningham.com/",
  },
  {
    name: "Sarah Guan",
    role: "FractalU instructor, Worldbuilding",
    twitter: "https://x.com/Sarah_Guan",
    instagram: "https://www.instagram.com/a_cloud_poet/",
  },
  {
    name: "Sasha Manu",
    role: "FractalU instructor, Buddhist Theory and Practice",
    substack: "https://apsis.substack.com/",
    website: "https://www.sashamanu.com/",
  },
  {
    name: "Sebastian Hodge",
    role: "FractalU instructor, Collaborative Drawing",
    twitter: "https://x.com/SebasHodge",
    website: "https://sebastiancooperhodge.com",
    instagram: "https://www.instagram.com/sebastianhodge",
  },
  {
    name: "Shantanu Bala",
    role: "FractalU instructor, Electronics 101",
  },
  {
    name: "Shanthi Soans",
    role: "FractalU instructor, Design an Agrarian Industrial Commune",
    twitter: "https://x.com/evodevotee",
  },
  {
    name: "Shubham Chandel",
    role: "FractalU instructor, Frontier Language Models",
    twitter: "https://x.com/sksq96",
    website: "https://shubham.lol/",
  },
  {
    name: "Stephen Thomas",
    role: "FractalU instructor, Rewrite Your Personal Narrative; Social Climbers",
    substack: "https://substack.com/@stephenthomaswriter",
    website: "https://stephenthomaswriter.com/",
  },
  {
    name: "Stephen Webster",
    role: "Host, Bible and Classics Reading Group",
  },
  {
    name: "Sue Morrison",
    role: "FractalU instructor, Clown Through Mask",
  },
  {
    name: "Surya Raghavendran",
    role: "FractalU instructor, Mathematics of Music",
  },
  {
    name: "Swarnim Kalbande",
    role: "FractalU instructor, Mathematical Thinking",
  },
  {
    name: "Taco Belle",
    role: "FractalU instructor, Communication, Conflict, and Reality",
    twitter: "https://x.com/animalologist",
  },
  {
    name: "Tina He",
    role: "Host, SideQuest IRL",
    website: "https://tina-he.com",
  },
  {
    name: "Tyler Alterman",
    role: "Co-founder, FractalU",
    twitter: "https://x.com/TylerAlterman",
    website: "https://tyleralterman.com/",
  },
  {
    name: "Ulysse Pence",
    role: "Host, Fractal Brunch",
    twitter: "https://x.com/ulyssepence",
    website: "https://ulyssepence.com",
  },
  {
    name: "Ulysses Chuang",
    role: "Co-founder, [Merlin’s Place](https://supernuclear.substack.com/p/case-study-merlins-place)",
    substack: "https://ulyart.substack.com/",
    website: "http://www.ulysseschuang.com/",
  },
  {
    name: "Vangeline",
    role: "FractalU instructor, Butoh",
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
];
