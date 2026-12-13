import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";

vi.mock("@/components/three/FractalCityScene", () => ({
  FractalCityScene: () => <div data-testid="fractal-city-mock" />,
}));

vi.mock("@/components/gallery/PhotoGallery", () => ({
  PhotoGallery: () => <div data-testid="photo-gallery-mock" />,
}));

vi.mock("@/components/sections/OriginStory", () => ({
  OriginStory: () => <div data-testid="origin-story-mock" />,
}));

import { Home } from "@/pages/Home";

const OUTLETS = [
  "Financial Times",
  "The Atlantic",
  "Bloomberg",
  "Architectural Digest",
  "Astral Codex Ten",
] as const;

function renderHome() {
  const { hook } = memoryLocation({ path: "/", static: true });
  return render(
    <WouterRouter hook={hook}>
      <Home />
    </WouterRouter>,
  );
}

function setViewport(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
}

describe("As Seen In press section", () => {
  it("sits between the photo gallery and the Curious about Fractal callout", () => {
    renderHome();
    const gallery = screen.getByTestId("photo-gallery-mock");
    const press = screen.getByRole("region", { name: "As Seen In" });
    const callout = screen.getByText("Curious about Fractal?");

    expect(gallery.compareDocumentPosition(press) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(press.compareDocumentPosition(callout) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(press).toHaveClass("bg-background", "text-foreground", "overflow-x-clip");
    expect(press.textContent).not.toMatch(/formerly/i);
    expect(press.textContent).not.toMatch(/Slate Star Codex/);
  });

  it("exposes the five outlets in order with accessible names", () => {
    renderHome();
    const press = screen.getByRole("region", { name: "As Seen In" });
    const marks = press.querySelectorAll("svg");

    expect(Array.from(marks, (mark) => mark.getAttribute("aria-label"))).toEqual([...OUTLETS]);
    for (const name of OUTLETS) {
      const mark = screen.getByRole("img", { name });
      expect(mark.querySelector("title")?.textContent).toBe(name);
      expect(mark).toHaveClass("max-w-full", "w-auto", "text-foreground");
      expect(mark.querySelector("path")).toHaveAttribute("fill", "currentColor");
    }
  });

  it.each([375, 1280])("wraps and centers inside the page gutter at %ipx", (width) => {
    setViewport(width);
    renderHome();

    expect(window.innerWidth).toBe(width);
    const press = screen.getByRole("region", { name: "As Seen In" });
    const list = press.querySelector("ul");

    expect(press.querySelector(".page-gutter")).toBeTruthy();
    expect(list).toHaveClass("flex", "flex-wrap", "items-center", "justify-center");
    expect(list).not.toHaveClass("flex-nowrap");
    expect(press.querySelectorAll("li")).toHaveLength(OUTLETS.length);
  });
});
