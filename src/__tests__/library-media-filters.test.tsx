import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import { LibraryPage } from "@/pages/LibraryPage";
import {
  PUBLICATION_DOCUMENTS,
  getLibraryMediaTypes,
  type DocumentCategory,
} from "@/data/publications-documents";

function renderLibrary() {
  const { hook } = memoryLocation({ path: "/library", static: true });
  return render(
    <WouterRouter hook={hook}>
      <LibraryPage />
    </WouterRouter>,
  );
}

function titlesFor(category?: DocumentCategory) {
  return PUBLICATION_DOCUMENTS
    .filter((document) => category === undefined || document.category === category)
    .map((document) => document.title);
}

function linkName(title: string) {
  return new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

describe("Library media types", () => {
  it("offers All plus one pill for each media type present in the archive", () => {
    const types = getLibraryMediaTypes();
    expect(PUBLICATION_DOCUMENTS.some((document) => document.id === "ebr-interview")).toBe(false);
    expect(types.map((type) => type.value)).toEqual(["essay", "podcast", "talk", "video", "project"]);
    expect(types.map((type) => type.label)).toEqual(["Essay", "Podcast", "Talk", "Video", "Project"]);
    expect(types.find((type) => type.value === "podcast")?.count).toBeGreaterThan(0);
    for (const type of types) {
      expect(PUBLICATION_DOCUMENTS.filter((document) => document.category === type.value)).toHaveLength(type.count);
    }
    expect(getLibraryMediaTypes([{ ...PUBLICATION_DOCUMENTS[0], category: "substack" }]).map((type) => type.label)).toEqual(["Publication"]);
  });
});

describe("Library media-type filters", () => {
  it("keeps the archive search commented out until there is more media", () => {
    const source = readFileSync(resolve("src/components/publications/ArchiveToolbar.tsx"), "utf8");
    const executable = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(source).toContain("paused until the Library has more media");
    expect(source).toContain("<ArchiveSearch value={query} onChange={setQuery} />");
    expect(executable).not.toContain("ArchiveSearch");

    renderLibrary();
    expect(screen.queryByRole("searchbox", { name: "Search the archive" })).not.toBeInTheDocument();
  });

  it("filters the archive from an accessible, wrapping set of media-type pills", () => {
    renderLibrary();
    const group = screen.getByRole("group", { name: "Filter by media type" });
    expect(group).toHaveClass("flex", "flex-wrap");
    expect(group.closest("[data-component-colorway]")).toHaveAttribute("data-component-colorway", "library");

    const labels = ["All", ...getLibraryMediaTypes().map((type) => type.label)];
    const buttons = labels.map((label) => within(group).getByRole("button", { name: label }));
    expect(buttons).toHaveLength(labels.length);
    for (const button of buttons) {
      expect(button).toHaveAttribute("type", "button");
      expect(button).not.toBeDisabled();
      expect(button).toHaveClass("min-h-11", "rounded-full");
      button.focus();
      expect(document.activeElement).toBe(button);
    }
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    expect(buttons.slice(1).every((button) => button.getAttribute("aria-pressed") === "false")).toBe(true);

    for (const title of titlesFor()) {
      expect(screen.getByRole("link", { name: linkName(title) })).toBeInTheDocument();
    }

    fireEvent.click(within(group).getByRole("button", { name: "Talk" }));
    expect(within(group).getByRole("button", { name: "Talk" })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
    for (const title of titlesFor("talk")) {
      expect(screen.getByRole("link", { name: linkName(title) })).toBeInTheDocument();
    }
    for (const title of titlesFor("essay")) {
      expect(screen.queryByRole("link", { name: linkName(title) })).not.toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(within(group).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: /How to Live Near Your Friends/ })).toBeInTheDocument();

    fireEvent.click(within(group).getByRole("button", { name: "Project" }));
    expect(screen.getByRole("link", { name: /Social Fabric NYC/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Fooming the Fractal/ })).not.toBeInTheDocument();

    fireEvent.click(within(group).getByRole("button", { name: "All" }));
    expect(screen.getByRole("link", { name: /Fooming the Fractal/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });
});
