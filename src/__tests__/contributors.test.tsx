import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PeoplePage } from "@/pages/PeoplePage";
import {
  CONTRIBUTORS,
  contributorInitials,
  contributorLinks,
  contributorRoleParts,
  contributorRoleText,
} from "@/data/contributors";

function renderPeoplePage() {
  const { hook } = memoryLocation({ path: "/people", static: true });
  return render(
    <WouterRouter hook={hook}>
      <PeoplePage />
    </WouterRouter>,
  );
}

describe("contributors data", () => {
  it("lists 119 contributors, including the Fractal Brunch hosts", () => {
    expect(CONTRIBUTORS).toHaveLength(119);
    const names = CONTRIBUTORS.map((person) => person.name);
    expect(names).toEqual(
      [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })),
    );
    expect(names[0]).toBe("Aaron Williams");
    expect(names.at(-1)).toBe("Zu Shi");
    expect(names.indexOf("Aaron Williams")).toBeLessThan(names.indexOf("Akpanoluo Etteh"));
    expect(names.indexOf("Akpanoluo Etteh")).toBeLessThan(names.indexOf("Alejandro Pumarejo"));
    expect(CONTRIBUTORS.find((person) => person.name === "Akpanoluo Etteh")).toEqual({
      name: "Akpanoluo Etteh",
      role: "Host, Data Salon",
      photo: "/images/people/akpanoluo-etteh.webp",
      substack: "https://akpanoluo.substack.com",
      instagram: "https://www.instagram.com/aktopus/",
    });
    expect(names).not.toContain("Cece");
    expect(names.indexOf("Cece Pizzarelli")).toBeLessThan(names.indexOf("Chandiran Dhukkaram"));
    expect(CONTRIBUTORS.find((person) => person.name === "Cece Pizzarelli")).toEqual({
      name: "Cece Pizzarelli",
      role: "Photographer, 2024",
      photo: "/images/people/cece-pizzarelli.webp",
    });
    expect(contributorLinks(CONTRIBUTORS.find((person) => person.name === "Cece Pizzarelli")!)).toEqual([]);
    expect(names.indexOf("Chandiran Dhukkaram")).toBeLessThan(names.indexOf("Chris Kroenke"));
    expect(names).not.toContain("Chandiran");
    expect(CONTRIBUTORS.find((person) => person.name === "Chandiran Dhukkaram")).toMatchObject({
      role: "Host, SideQuest IRL",
      twitter: "https://x.com/patxnoir",
    });
    expect(names.indexOf("Exa Viera")).toBeLessThan(names.indexOf("Francisco Carvalho (Xiq)"));
    expect(names.indexOf("Francisco Carvalho (Xiq)")).toBeLessThan(names.indexOf("Han Murphy"));
    expect(CONTRIBUTORS.find((person) => person.name === "Han Murphy")?.role).toBe(
      "FractalU instructor, Generative Poetry",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Francisco Carvalho (Xiq)")).toEqual({
      name: "Francisco Carvalho (Xiq)",
      role: "Host, AI for Collective Sensemaking Unconference; [Community Archive](https://www.community-archive.org/) Hackathon",
      photo: "/images/people/francisco-carvalho.webp",
      twitter: "https://x.com/exgenesis",
      website: "https://francisco.garden/",
    });
    expect(names.indexOf("Ulysses Chuang")).toBeLessThan(names.indexOf("Vangeline"));
    expect(names.indexOf("Vangeline")).toBeLessThan(names.indexOf("Zachary Stamp"));
    expect(CONTRIBUTORS.find((person) => person.name === "Aaron Williams")).toMatchObject({
      role: "Host, Fractal Brunch",
      twitter: "https://x.com/aaaronwill",
    });
    expect(CONTRIBUTORS.find((person) => person.name === "Ulysse Pence")).toMatchObject({
      role: "Host, Fractal Brunch",
      twitter: "https://x.com/ulyssepence",
      website: "https://ulyssepence.com",
    });
    expect(names).not.toContain("Devlin Stark");
    expect(names).not.toContain("John Williams");
    expect(names).not.toContain("Ryan Zhuo");
    expect(names).not.toContain("Vie Cantara-Blake");
    expect(names).not.toContain("Mars Holscher");
    expect(names).not.toContain("Cawley");
    expect(names).not.toContain("Nicole Ruiz");
    expect(names).not.toContain("Doug Browne");
    expect(names.indexOf("Mark Estefanos")).toBeLessThan(names.indexOf("Maryann Bell"));
    expect(names.indexOf("Maryann Bell")).toBeLessThan(names.indexOf("Mason Melead"));
    expect(CONTRIBUTORS.find((person) => person.name === "Maryann Bell")).toEqual({
      name: "Maryann Bell",
      role: "Host, Claude Squad",
      photo: "/images/people/maryann-bell.webp",
      twitter: "https://x.com/maremarebell",
      instagram: "https://www.instagram.com/maremarebell",
    });
    expect(names).not.toContain("Bridget");
    expect(names).not.toContain("Max and Isaac");
    expect(names.indexOf("Brian Kateman")).toBeLessThan(names.indexOf("Bridget MacAvoy"));
    expect(names.indexOf("Bridget MacAvoy")).toBeLessThan(names.indexOf("Brooks Flannery"));
    expect(CONTRIBUTORS.find((person) => person.name === "Bridget MacAvoy")).toEqual({
      name: "Bridget MacAvoy",
      role: "FractalU instructor, Poetry Through Persona",
      photo: "/images/people/bridget-macavoy.webp",
      twitter: "https://x.com/personarotator",
    });
    expect(names.indexOf("Ian Howe")).toBeLessThan(names.indexOf("Isaac Rose-Berman"));
    expect(names.indexOf("Isaac Rose-Berman")).toBeLessThan(names.indexOf("Ivy Zhang"));
    expect(names.indexOf("Mason Melead")).toBeLessThan(names.indexOf("Max Chiswick"));
    expect(names.indexOf("Max Chiswick")).toBeLessThan(names.indexOf("Max Nichols"));
    expect(CONTRIBUTORS.find((person) => person.name === "Isaac Rose-Berman")?.role).toBe(
      "FractalU instructor, Optimal Decision Making in Gambling and Life",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Max Chiswick")?.role).toBe(
      "FractalU instructor, Optimal Decision Making in Gambling and Life",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Julianna Roberts")?.role).toBe(
      "Designer, FractalNYC.com",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Mason Melead")?.role).toBe(
      "FractalU steward, 2026",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Robert Hart")?.role).toBe(
      "FractalU instructor, Singing from Shy to Fly",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Taco Belle")?.role).toBe(
      "FractalU instructor, Communication, Conflict, and Reality",
    );
    expect(names.indexOf("David Shimel")).toBeLessThan(names.indexOf("Derek Razo"));
    expect(names.indexOf("Derek Razo")).toBeLessThan(names.indexOf("Dorothy Ren"));
    expect(CONTRIBUTORS.find((person) => person.name === "Derek Razo")).toEqual({
      name: "Derek Razo",
      role: "Sales Coach, Fractal Accelerator",
      photo: "/images/people/derek-razo.webp",
    });
    expect(contributorLinks(CONTRIBUTORS.find((person) => person.name === "Derek Razo")!)).toEqual([]);
    expect(names.indexOf("Alejandro Pumarejo")).toBeLessThan(names.indexOf("Alex Grin"));
    expect(names.indexOf("Alex Grin")).toBeLessThan(names.indexOf("Alex Petralia"));
    expect(CONTRIBUTORS.find((person) => person.name === "Alex Grin")).toEqual({
      name: "Alex Grin",
      role: "Co-founder, [Fractal Boston](https://fractal.boston/)",
      photo: "/images/people/alex-grin.webp",
      twitter: "https://x.com/grin_io",
      substack: "https://substack.com/@grin",
      website: "https://grin.io",
    });
    expect(names.indexOf("Bea")).toBeLessThan(names.indexOf("Ben Orenstein"));
    expect(names.indexOf("Ben Orenstein")).toBeLessThan(names.indexOf("Brendan Donovan"));
    expect(CONTRIBUTORS.find((person) => person.name === "Ben Orenstein")).toEqual({
      name: "Ben Orenstein",
      role: "Co-founder, [Fractal Boston](https://fractal.boston/)",
      photo: "/images/people/ben-orenstein.webp",
      twitter: "https://x.com/r00k",
      substack: "https://substack.com/@benorenstein",
      website: "https://ben.net",
    });
    expect(names.indexOf("Chandiran Dhukkaram")).toBeLessThan(names.indexOf("Chiara Gerosa"));
    expect(names.indexOf("Chiara Gerosa")).toBeLessThan(names.indexOf("Chris Kroenke"));
    expect(CONTRIBUTORS.find((person) => person.name === "Chiara Gerosa")).toEqual({
      name: "Chiara Gerosa",
      role: "Co-founder, [Fractal Geneva](https://fractalgva.ch/)",
      photo: "/images/people/chiara-gerosa.webp",
      twitter: "https://x.com/chiaragerosa",
      substack: "https://notquitechiara.substack.com/",
    });
    expect(names.indexOf("Jocelyn Orante")).toBeLessThan(names.indexOf("Joe Pisano"));
    expect(names.indexOf("Joe Pisano")).toBeLessThan(names.indexOf("Julianna Roberts"));
    expect(CONTRIBUTORS.find((person) => person.name === "Joe Pisano")).toEqual({
      name: "Joe Pisano",
      role: "Facilities manager, Fractal Campus",
      photo: "/images/people/joe-pisano.webp",
    });
    expect(contributorLinks(CONTRIBUTORS.find((person) => person.name === "Joe Pisano")!)).toEqual([]);
    expect(names.indexOf("Kez Knopp")).toBeLessThan(names.indexOf("Konrad Seifert"));
    expect(names.indexOf("Konrad Seifert")).toBeLessThan(names.indexOf("Kshitij Lauria"));
    expect(CONTRIBUTORS.find((person) => person.name === "Konrad Seifert")).toEqual({
      name: "Konrad Seifert",
      role: "Co-founder, [Fractal Geneva](https://fractalgva.ch/)",
      photo: "/images/people/konrad-seifert.webp",
      twitter: "https://x.com/praeterproptr",
      substack: "https://konradseifert.substack.com/",
      website: "https://konrads.link",
    });
    expect(names.indexOf("Zachary Stephens")).toBeLessThan(names.indexOf("Zu Shi"));
    expect(CONTRIBUTORS.find((person) => person.name === "Zu Shi")).toEqual({
      name: "Zu Shi",
      role: "Co-founder, [Merlin’s Place](https://supernuclear.substack.com/p/case-study-merlins-place)",
      photo: "/images/people/zu-shi.webp",
      twitter: "https://x.com/__zushi",
      substack: "https://substack.com/@zushi",
    });
  });

  it("keeps only the public role and links", () => {
    for (const person of CONTRIBUTORS) {
      expect(person).not.toHaveProperty("all_roles");
      expect(person).not.toHaveProperty("classes");
      expect(person).not.toHaveProperty("notes");
      expect(person).not.toHaveProperty("semesters");
      expect(person.name.trim()).not.toBe("");
      expect(person.role.trim()).not.toBe("");
    }

    const mason = CONTRIBUTORS.find((person) => person.name === "Mason Melead")!;
    expect(contributorLinks(mason)).toEqual([
      { label: "X", href: "https://x.com/wigglybone", kind: "x" },
      { label: "Website", href: "https://masonmelead.com/", kind: "website" },
    ]);

    // Music and video hosts in `other` get their own logo.
    const david = CONTRIBUTORS.find((person) => person.name === "David Shimel")!;
    expect(contributorLinks(david).map((link) => [link.label, link.kind])).toEqual([
      ["X", "x"],
      ["Website", "website"],
      ["Instagram", "instagram"],
      ["YouTube", "youtube"],
      ["SoundCloud", "soundcloud"],
      ["Spotify", "spotify"],
    ]);
    const christine = CONTRIBUTORS.find((person) => person.name === "Christine Shiba")!;
    expect(contributorLinks(christine).map((link) => [link.label, link.kind])).toEqual([
      ["X", "x"],
      ["Substack", "substack"],
      ["Website", "website"],
      ["YouTube", "youtube"],
    ]);

    expect(contributorLinks(CONTRIBUTORS.find((person) => person.name === "Ulysse Pence")!)).toEqual([
      { label: "X", href: "https://x.com/ulyssepence", kind: "x" },
      { label: "Website", href: "https://ulyssepence.com", kind: "website" },
    ]);
  });

  it("shows no LinkedIn or GitHub links", () => {
    for (const person of CONTRIBUTORS) {
      for (const link of contributorLinks(person)) {
        expect(new URL(link.href).hostname).not.toMatch(/(^|\.)(linkedin|github)\.com$/);
      }
    }
  });

  it("gives every link label within one person a unique name", () => {
    for (const person of CONTRIBUTORS) {
      const labels = contributorLinks(person).map((link) => link.label);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });

  it("keeps the approved personal sites and existing public links", () => {
    const hrefs = (name: string) =>
      contributorLinks(CONTRIBUTORS.find((person) => person.name === name)!).map((link) => link.href);

    expect(hrefs("Aaron Williams")).toEqual(["https://x.com/aaaronwill", "https://awill.co/"]);
    expect(hrefs("Akpanoluo Etteh")).toEqual([
      "https://akpanoluo.substack.com",
      "https://www.instagram.com/aktopus/",
    ]);
    expect(hrefs("Alex Petralia")).toEqual([
      "https://casewhenthen.substack.com/",
      "https://alexpetralia.com/",
    ]);
    expect(hrefs("Alex Pinheiro")).toEqual(["https://bayesianpoker.com/about/"]);
    expect(hrefs("Anthony Castrio")).toEqual([
      "https://x.com/AnthonyCastrio",
      "https://castrio.me/",
    ]);
    expect(hrefs("Anthony Castrio").join(" ")).not.toContain("castrio.com");
    expect(hrefs("Dagny Miller")).toEqual([
      "https://www.dagnymiller.com/",
      "https://www.gothamtango.com/dagnyeran",
    ]);
    expect(hrefs("Daniel Wu")).toEqual([
      "https://danjwu.substack.com/",
      "https://danjwu.com/",
      "https://scholar.google.com/citations?user=xG9IFH8AAAAJ&hl=en",
    ]);
    expect(hrefs("Ian Fisher")).toEqual(["https://iafisher.com/"]);
    expect(hrefs("Mercer Shavelson")).toEqual(["https://mercershavelson.bandcamp.com/"]);
    expect(hrefs("Madhu Sriram")).toEqual([
      "https://x.com/madhu___s",
      "https://madhuu.substack.com/",
      "https://madhusriram.com/",
    ]);
    expect(hrefs("Tyler Alterman")).toEqual([
      "https://x.com/TylerAlterman",
      "https://tyleralterman.com/",
    ]);
    expect(hrefs("Francisco Carvalho (Xiq)")).toEqual([
      "https://x.com/exgenesis",
      "https://francisco.garden/",
    ]);
    expect(hrefs("Francisco Carvalho (Xiq)")).not.toContain("https://www.community-archive.org/");
    expect(hrefs("Allegra Rosenberg")).toEqual(["https://tchotchke.substack.com"]);
    expect(hrefs("Bridget MacAvoy")).toEqual(["https://x.com/personarotator"]);
    expect(hrefs("Han Murphy")).toEqual([]);
    expect(hrefs("Isaac Rose-Berman")).toEqual([
      "https://x.com/roundrobin42",
      "https://howgamblingworks.substack.com",
      "https://www.isaacroseberman.com",
    ]);
    expect(hrefs("Ivy Zhang")).toEqual(["https://x.com/_ivyzhang", "https://ivyzhang.me"]);
    expect(hrefs("Jakob Wolski (Kuba)")).toEqual(["https://www.humanatplay.com"]);
    expect(hrefs("Jocelyn Orante")).toEqual([
      "https://joceorante.substack.com",
      "https://www.jocelynorante.com",
    ]);
    expect(hrefs("Kyle Barnes")).toEqual([
      "https://www.kylebarn.es",
      "https://buttondown.com/moon-bulletin/archive/",
    ]);
    expect(hrefs("Lukas Steinbock")).toEqual([
      "https://x.com/lukassteinbock",
      "https://thetakeoff.substack.com",
    ]);
    expect(hrefs("Madeline Griswold")).toEqual([
      "https://x.com/MadelineGris",
      "https://madelinegriswold.com",
    ]);
    expect(hrefs("Max Chiswick")).toEqual([]);
    expect(hrefs("Parth Agrawal")).toEqual([
      "https://x.com/mr_samosaman",
      "https://substack.com/@mrsamosa",
      "https://parth.ing",
    ]);
    expect(hrefs("Pavitthra Pandurangan")).toEqual([
      "https://x.com/pav_light",
      "https://chaosophia.substack.com",
      "https://pavitthra.com",
    ]);
    expect(hrefs("Ricki Heicklen")).toEqual([
      "https://x.com/tradegal_",
      "https://bayesshammai.substack.com",
    ]);
    expect(hrefs("Sam Andrews")).toEqual([
      "https://x.com/_samand_",
      "https://analogsam.substack.com",
      "https://samantha-andrews.com",
      "https://www.youtube.com/@SamanthaAndrews",
    ]);
    expect(
      contributorLinks(CONTRIBUTORS.find((person) => person.name === "Kyle Barnes")!).find((link) =>
        link.href.includes("buttondown.com"),
      ),
    ).toMatchObject({
      href: "https://buttondown.com/moon-bulletin/archive/",
      label: "buttondown.com",
      kind: "website",
    });
    expect(hrefs("Sebastian Hodge")).toEqual([
      "https://sebastiancooperhodge.com",
      "https://www.instagram.com/sebastianhodge",
    ]);
    expect(CONTRIBUTORS.find((person) => person.name === "Sebastian Hodge")).toEqual({
      name: "Sebastian Hodge",
      role: "Muralist, Fractal Campus",
      photo: "/images/people/sebastian-hodge.webp",
      website: "https://sebastiancooperhodge.com",
      instagram: "https://www.instagram.com/sebastianhodge",
    });
    expect(hrefs("Alex Grin")).toEqual([
      "https://x.com/grin_io",
      "https://substack.com/@grin",
      "https://grin.io",
    ]);
    expect(hrefs("Ben Orenstein")).toEqual([
      "https://x.com/r00k",
      "https://substack.com/@benorenstein",
      "https://ben.net",
    ]);
    expect(hrefs("Chiara Gerosa")).toEqual([
      "https://x.com/chiaragerosa",
      "https://notquitechiara.substack.com/",
    ]);
    expect(hrefs("Konrad Seifert")).toEqual([
      "https://x.com/praeterproptr",
      "https://konradseifert.substack.com/",
      "https://konrads.link",
    ]);
    expect(hrefs("Zu Shi")).toEqual([
      "https://x.com/__zushi",
      "https://substack.com/@zushi",
    ]);
    expect(hrefs("Shantanu Bala")).toEqual([]);
    expect(hrefs("Derek Razo")).toEqual([]);
    expect(hrefs("Joe Pisano")).toEqual([]);
    expect(hrefs("Sue Morrison")).toEqual([]);
  });
});

// Role queries walk the whole accessibility tree; with ~90 entries that is slow
// enough to time out when the full suite runs in parallel, so link lookups go
// straight to the accessible name the page sets.
function linkNamed(prefix: string): HTMLAnchorElement {
  const link = document.querySelector<HTMLAnchorElement>(`a[aria-label^="${prefix}"]`);
  if (!link) throw new Error(`No link whose accessible name starts with "${prefix}"`);
  return link;
}

describe("contributor photos", () => {
  const photoDir = join(process.cwd(), "public/images/people");

  it("points every photo at a WebP file that exists, and ships no unused photos", () => {
    const withPhoto = CONTRIBUTORS.filter((person) => person.photo);
    expect(withPhoto).toHaveLength(103);
    expect(CONTRIBUTORS.find((person) => person.name === "Anna Gregor")?.photo).toBe(
      "/images/people/anna-gregor.webp",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Exa Viera")?.photo).toBe(
      "/images/people/exa-viera.webp",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Olivia Tai")?.photo).toBe(
      "/images/people/olivia-tai.webp",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Sue Morrison")?.photo).toBe(
      "/images/people/sue-morrison.webp",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Derek Razo")?.photo).toBe(
      "/images/people/derek-razo.webp",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Joe Pisano")?.photo).toBe(
      "/images/people/joe-pisano.webp",
    );
    expect(CONTRIBUTORS.find((person) => person.name === "Zu Shi")?.photo).toBe(
      "/images/people/zu-shi.webp",
    );
    const used = new Set<string>();
    for (const person of withPhoto) {
      expect(person.photo).toMatch(/^\/images\/people\/[a-z0-9-]+\.webp$/);
      const file = person.photo!.slice("/images/people/".length);
      expect(existsSync(join(photoDir, file)), `${person.name}: ${file}`).toBe(true);
      expect(used.has(file), `${file} is used twice`).toBe(false);
      used.add(file);
    }
    expect(readdirSync(photoDir).sort()).toEqual([...used].sort());
  });

  it("builds up to two initials for people without a photo", () => {
    expect(contributorInitials("Olivia Tai")).toBe("OT");
    expect(contributorInitials("Roger’s Bacon")).toBe("RB");
    expect(contributorInitials("Leo O’Brien")).toBe("LO");
    expect(contributorInitials("Allie Leilani Boenig")).toBe("AB");
    expect(contributorInitials("Bea")).toBe("B");
    expect(contributorInitials("Ms. G")).toBe("MG");
  });

  it("shows a decorative photo or initials beside every contributor", () => {
    renderPeoplePage();
    const entries = Array.from(document.querySelectorAll("[data-contributor]"));
    expect(entries).toHaveLength(CONTRIBUTORS.length);
    CONTRIBUTORS.forEach((person, index) => {
      const entry = entries[index];
      const photo = entry.querySelector("img[data-contributor-photo]");
      const initials = entry.querySelector("[data-contributor-initials]");
      if (person.photo) {
        expect(photo).toHaveAttribute("src", person.photo);
        expect(photo).toHaveAttribute("alt", "");
        expect(photo).toHaveAttribute("loading", "lazy");
        expect(initials).toBeNull();
      } else {
        expect(photo).toBeNull();
        expect(initials).toHaveTextContent(contributorInitials(person.name));
        expect(initials).toHaveAttribute("aria-hidden", "true");
      }
    });
  });
});

describe("linked roles", () => {
  it("splits a role into plain and linked parts", () => {
    expect(contributorRoleParts("Host, Fractal Brunch")).toEqual([{ text: "Host, Fractal Brunch" }]);
    expect(contributorRoleParts("Founder, [Cuties](https://cuties.app/community/fractal/directory)")).toEqual([
      { text: "Founder, " },
      { text: "Cuties", href: "https://cuties.app/community/fractal/directory" },
    ]);
    expect(contributorRoleText("Co-founder, [A](https://a.example) and [B](https://b.example)!")).toBe(
      "Co-founder, A and B!",
    );
  });

  it("lists Christine Shiba and Ulysses Chuang with linked roles", () => {
    const names = CONTRIBUTORS.map((person) => person.name);
    expect(names.indexOf("Christian Mortensen")).toBeLessThan(names.indexOf("Christine Shiba"));
    expect(names.indexOf("Christine Shiba")).toBeLessThan(names.indexOf("Clara Wiest"));
    expect(CONTRIBUTORS.find((person) => person.name === "Christine Shiba")).toEqual({
      name: "Christine Shiba",
      role: "Founder, [Cuties](https://cuties.app/community/fractal/directory)",
      photo: "/images/people/christine-shiba.webp",
      twitter: "https://x.com/christineist",
      substack: "https://christineist.substack.com/p/my-talking-points",
      website:
        "https://docs.google.com/document/d/1zl33fxKigWN4Hd1AWOxopuvzQZfPpMUwGTLbB07dXzU/edit?usp=sharing",
      other: ["https://www.youtube.com/@christineist/"],
    });
    expect(
      contributorRoleParts(CONTRIBUTORS.find((person) => person.name === "Ulysses Chuang")!.role),
    ).toEqual([
      { text: "Co-founder, " },
      {
        text: "Merlin’s Place",
        href: "https://supernuclear.substack.com/p/case-study-merlins-place",
      },
    ]);
  });

  it("renders the linked words as links inside the role", () => {
    renderPeoplePage();
    const entry = (name: string) =>
      Array.from(document.querySelectorAll("[data-contributor]")).find(
        (item) => item.querySelector("h3")?.textContent === name,
      )!;
    const cuties = entry("Christine Shiba").querySelector("p a")!;
    expect(cuties).toHaveTextContent("Cuties");
    expect(cuties).toHaveAttribute("href", "https://cuties.app/community/fractal/directory");
    expect(entry("Christine Shiba").querySelector("p")).toHaveTextContent("Founder, Cuties");
    const merlins = entry("Ulysses Chuang").querySelector("p a")!;
    expect(merlins).toHaveTextContent("Merlin’s Place");
    expect(merlins).toHaveAttribute(
      "href",
      "https://supernuclear.substack.com/p/case-study-merlins-place",
    );
    const archive = entry("Francisco Carvalho (Xiq)").querySelector("p a")!;
    expect(archive.textContent).toBe("Community Archive");
    expect(archive).toHaveAttribute("href", "https://www.community-archive.org/");
    expect(archive.nextSibling?.textContent).toBe(" Hackathon");
    expect(entry("Francisco Carvalho (Xiq)").querySelector("p")).toHaveTextContent(
      "Host, AI for Collective Sensemaking Unconference; Community Archive Hackathon",
    );
    expect(linkNamed("Francisco Carvalho (Xiq), Website")).toHaveAttribute(
      "href",
      "https://francisco.garden/",
    );
    const elena = entry("Elena Navarrete");
    const closeReading = elena.querySelector("p a")!;
    expect(elena.querySelector("p")).toHaveTextContent("Founder, Close Reading NYC");
    expect(closeReading).toHaveTextContent("Close Reading NYC");
    expect(closeReading).toHaveAttribute("href", "https://www.closereadingnyc.com/");
    expect(closeReading).toHaveAttribute("target", "_blank");
    expect(closeReading).toHaveAttribute("rel", "noopener noreferrer");
    expect(closeReading.previousSibling?.textContent).toBe("Founder, ");
    const boston = entry("Alex Grin").querySelector("p a")!;
    expect(entry("Alex Grin").querySelector("p")).toHaveTextContent("Co-founder, Fractal Boston");
    expect(boston).toHaveTextContent("Fractal Boston");
    expect(boston).toHaveAttribute("href", "https://fractal.boston/");
    const geneva = entry("Chiara Gerosa").querySelector("p a")!;
    expect(entry("Chiara Gerosa").querySelector("p")).toHaveTextContent("Co-founder, Fractal Geneva");
    expect(geneva).toHaveTextContent("Fractal Geneva");
    expect(geneva).toHaveAttribute("href", "https://fractalgva.ch/");
    const zuMerlin = entry("Zu Shi").querySelector("p a")!;
    expect(entry("Zu Shi").querySelector("p")).toHaveTextContent("Co-founder, Merlin’s Place");
    expect(zuMerlin).toHaveTextContent("Merlin’s Place");
    expect(zuMerlin).toHaveAttribute(
      "href",
      "https://supernuclear.substack.com/p/case-study-merlins-place",
    );
    expect(linkNamed("Elena Navarrete, Substack")).toHaveAttribute(
      "href",
      "https://closereadingnyc.substack.com/",
    );
    expect(linkNamed("Elena Navarrete, Website")).toHaveAttribute(
      "href",
      "https://closereadingnyc.com/",
    );
  });
});

describe("contributor note", () => {
  it("closes the list with an untitled note that links to the contributor form", () => {
    renderPeoplePage();
    const note = document.querySelector("[data-contributor-note]")!;
    expect(note.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "If you are a Fractal contributor and want to be added to the list, fill out this form. There are literally hundreds of you, so we just started by having an AI agent gather the most legible contributors — instructors, and hosts with >10 events.",
    );
    const formLink = note.querySelector("a");
    expect(formLink).toHaveAttribute("href", "/people/add");
    expect(formLink).toHaveTextContent("fill out this form");
    expect(note.parentElement?.parentElement?.querySelector(".text-label")).toBeNull();
    const list = document.querySelector("[data-contributor-list]")!;
    expect(list.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("Contributors page", () => {
  it("shows the headline, intro, every contributor, and the Cuties close", () => {
    renderPeoplePage();

    // No display headline: the SectorHeader names the page, so the h1 is
    // kept for the outline but visually hidden.
    expect(screen.getByRole("heading", { level: 1, name: "People" })).toHaveClass("sr-only");
    expect(document.querySelector(".text-display")).toBeNull();
    expect(screen.queryByRole("heading", { level: 1, name: "Contributors" })).toBeNull();
    const contributors = screen.getByRole("heading", { level: 2, name: "Contributors" });
    expect(contributors.compareDocumentPosition(screen.getByText("Here are some of Fractal's contributors...")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Plain DOM lookups: 119 role queries are slow enough in jsdom to time out
    // when the whole suite runs in parallel.
    const entries = Array.from(document.querySelectorAll("[data-contributor]"));
    expect(entries).toHaveLength(CONTRIBUTORS.length);
    entries.forEach((entry, index) => {
      const person = CONTRIBUTORS[index];
      expect(entry.querySelector("h3")?.textContent).toBe(person.name);
      expect(entry.querySelector("p")?.textContent).toBe(contributorRoleText(person.role));
    });

    expect(screen.queryByText(/Founding Debate Reading Group/)).toBeNull();
    expect(screen.queryByText(/Partiful events/)).toBeNull();
    expect(screen.queryByText("A Fractal Is a Friendship Infrastructure")).toBeNull();
    expect(
      Array.from(document.querySelectorAll("a")).some(
        (link) => (link.getAttribute("aria-label") ?? link.textContent ?? "").trim() === "Join Discord",
      ),
    ).toBe(false);

    // Links render as logos; the name lives on the link, not in visible text.
    const aaron = linkNamed("Aaron Williams, X");
    expect(aaron).toHaveAttribute("href", "https://x.com/aaaronwill");
    expect(aaron).toHaveAttribute("title", "X");
    expect(aaron.textContent).toBe("");
    expect(aaron.querySelector('svg[data-social-icon="x"]')).toBeTruthy();
    expect(document.querySelector('a[aria-label^="Aaron Williams, LinkedIn"]')).toBeNull();
    expect(
      linkNamed("David Shimel, YouTube").querySelector('svg[data-social-icon="youtube"]'),
    ).toBeTruthy();
    expect(
      linkNamed("David Shimel, SoundCloud").querySelector('svg[data-social-icon="soundcloud"]'),
    ).toBeTruthy();
    expect(
      linkNamed("David Shimel, Spotify").querySelector('svg[data-social-icon="spotify"]'),
    ).toBeTruthy();
    expect(
      linkNamed("Andrew Rose, Substack")
        .querySelector('svg[data-social-icon="substack"]'),
    ).toBeTruthy();
    expect(
      linkNamed("Ulysse Pence, Website")
        .querySelector('svg[data-social-icon="website"]'),
    ).toBeTruthy();
    expect(linkNamed("Ulysse Pence, Website")).toHaveAttribute(
      "href",
      "https://ulyssepence.com",
    );

    const cuties = screen.getByRole("heading", { level: 2, name: "Cuties" });
    const section = cuties.closest("section")!;
    expect(section.textContent).toContain(
      "Fractal has an opt-in directory on Cuties. If you would like to make friends, date, or find collaborators, Cuties is a good place to do that.",
    );
    const cutiesLinks = Array.from(section.querySelectorAll("a"));
    expect(cutiesLinks.map((link) => link.textContent)).toEqual(["Cuties", "Cuties"]);
    for (const link of cutiesLinks) {
      expect(link).toHaveAttribute("href", "https://cuties.app/community/fractal/directory");
    }

    // Rows with portraits: one column on phones, two on wider screens,
    // always in A–Z source order.
    const list = document.querySelector<HTMLElement>("[data-contributor-list]")!;
    expect(list.tagName).toBe("UL");
    expect(list).toHaveClass("grid", "grid-cols-1", "md:grid-cols-2", "lg:grid-cols-1", "xl:grid-cols-2");
    const names = Array.from(list.querySelectorAll(":scope > li h3")).map((node) => node.textContent);
    expect(names).toEqual(CONTRIBUTORS.map((person) => person.name));

    // Gold flood with a pinned pennant pair on desktop and an in-flow pair on phones.
    const main = screen.getByRole("main");
    expect(main).toHaveClass("bg-section-people", "text-foreground");
    expect(main.querySelectorAll('[data-banner-house="people"]')).toHaveLength(4);
    const pinned = main.querySelector("[data-pinned-pennants]")!;
    expect(pinned).toHaveClass("fixed");
    expect(pinned).toHaveClass("hidden", "lg:flex");
    expect(pinned.querySelectorAll('[data-banner-house="people"]')).toHaveLength(2);
  });
});
