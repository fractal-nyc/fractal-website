import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PeoplePage } from "@/pages/PeoplePage";
import { CONTRIBUTORS, contributorLinks } from "@/data/contributors";

function renderPeoplePage() {
  const { hook } = memoryLocation({ path: "/people", static: true });
  return render(
    <WouterRouter hook={hook}>
      <PeoplePage />
    </WouterRouter>,
  );
}

describe("contributors data", () => {
  it("lists 89 contributors, including the Fractal Brunch hosts", () => {
    expect(CONTRIBUTORS).toHaveLength(89);
    const names = CONTRIBUTORS.map((person) => person.name);
    expect(names).toEqual(
      [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })),
    );
    expect(names[0]).toBe("Aaron Williams");
    expect(names.at(-1)).toBe("Zachary Stephens");
    expect(names.indexOf("Cece")).toBeLessThan(names.indexOf("Chandiran"));
    expect(names.indexOf("Chandiran")).toBeLessThan(names.indexOf("Chris Kroenke"));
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
    expect(CONTRIBUTORS.find((person) => person.name === "Bridget")?.role).toBe(
      "FractalU instructor, Poetry Through Persona",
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
    expect(CONTRIBUTORS.find((person) => person.name === "Sai (Taco)")?.role).toBe(
      "FractalU instructor, Communication, Conflict, and Reality",
    );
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
      { label: "GitHub", href: "https://github.com/mjm517", kind: "github" },
    ]);

    const tyler = CONTRIBUTORS.find((person) => person.name === "Tyler Alterman")!;
    expect(contributorLinks(tyler).map((link) => [link.label, link.kind])).toEqual([
      ["X", "x"],
      ["fractalnyc.notion.site", "website"],
      ["tyleralterman.notion.site", "website"],
    ]);

    const arnav = CONTRIBUTORS.find((person) => person.name === "Arnav Sood")!;
    const arnavLabels = contributorLinks(arnav).map((link) => link.label);
    expect(new Set(arnavLabels).size).toBe(arnavLabels.length);
    expect(arnavLabels).toEqual(["Website", "GitHub", "GitHub/FractalU-Poker"]);

    expect(contributorLinks(CONTRIBUTORS.find((person) => person.name === "Aaron Williams")!)).toEqual([
      { label: "X", href: "https://x.com/aaaronwill", kind: "x" },
      { label: "LinkedIn", href: "https://linkedin.com/in/aaron-williams-91429a1a6", kind: "linkedin" },
    ]);
    expect(contributorLinks(CONTRIBUTORS.find((person) => person.name === "Ulysse Pence")!)).toEqual([
      { label: "X", href: "https://x.com/ulyssepence", kind: "x" },
      { label: "Website", href: "https://ulyssepence.com", kind: "website" },
      { label: "LinkedIn", href: "https://linkedin.com/in/ulyssepence", kind: "linkedin" },
    ]);
  });
});

describe("Contributors page", () => {
  it("shows the headline, intro, every contributor, and the Cuties close", () => {
    renderPeoplePage();

    expect(screen.getByRole("heading", { level: 1, name: "People" })).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 1, name: "Contributors" })).toBeNull();
    const contributors = screen.getByRole("heading", { level: 2, name: "Contributors" });
    expect(contributors.compareDocumentPosition(screen.getByText("Here are some of Fractal's many contributors...")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Plain DOM lookups: 91 role queries are slow enough in jsdom to time out
    // when the whole suite runs in parallel.
    const entries = Array.from(document.querySelectorAll("[data-contributor]"));
    expect(entries).toHaveLength(CONTRIBUTORS.length);
    entries.forEach((entry, index) => {
      const person = CONTRIBUTORS[index];
      expect(entry.querySelector("h3")?.textContent).toBe(person.name);
      expect(entry.querySelector("p")?.textContent).toBe(person.role);
    });

    expect(screen.queryByText(/Founding Debate Reading Group/)).toBeNull();
    expect(screen.queryByText(/Partiful events/)).toBeNull();
    expect(screen.queryByText("A Fractal Is a Friendship Infrastructure")).toBeNull();
    expect(screen.queryByRole("link", { name: "Join Discord" })).toBeNull();

    // Links render as logos; the name lives on the link, not in visible text.
    const aaron = screen.getByRole("link", { name: /Aaron Williams, X/ });
    expect(aaron).toHaveAttribute("href", "https://x.com/aaaronwill");
    expect(aaron).toHaveAttribute("title", "X");
    expect(aaron.textContent).toBe("");
    expect(aaron.querySelector('svg[data-social-icon="x"]')).toBeTruthy();
    const aaronLinkedIn = screen.getByRole("link", { name: /Aaron Williams, LinkedIn/ });
    expect(aaronLinkedIn).toHaveAttribute(
      "href",
      "https://linkedin.com/in/aaron-williams-91429a1a6",
    );
    expect(aaronLinkedIn.querySelector('svg[data-social-icon="linkedin"]')).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /Andrew Rose, Substack/ })
        .querySelector('svg[data-social-icon="substack"]'),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /Ulysse Pence, Website/ })
        .querySelector('svg[data-social-icon="website"]'),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: /Ulysse Pence, Website/ })).toHaveAttribute(
      "href",
      "https://ulyssepence.com",
    );

    const cuties = screen.getByRole("heading", { level: 2, name: "Cuties" });
    const section = cuties.closest("section")!;
    expect(section.textContent).toContain(
      "Fractal has an opt-in directory at Cuties. If you would like to make friends, date, or find collaborators, this is a good place to do that.",
    );
    expect(screen.getByRole("link", { name: /Cuties/ })).toHaveAttribute("href", "https://cuties.app");

    // Compact index: one column on phones, more columns as the viewport widens,
    // always in A–Z source order.
    const list = screen.getByRole("heading", { level: 3, name: "Aaron Williams" }).closest("ul")!;
    expect(list).toHaveClass("grid", "grid-cols-1", "sm:grid-cols-2");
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
