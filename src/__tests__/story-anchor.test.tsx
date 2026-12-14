import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";

vi.mock("@/components/three/FractalCityScene", () => ({
  FractalCityScene: () => <div data-testid="fractal-city-mock" />,
}));

import { Hero } from "@/components/sections/Hero";
import { OriginStory } from "@/components/sections/OriginStory";

describe("Story anchor integrity", () => {
  it("leaves the canonical #story anchor to the Home section wrapper", () => {
    const { container } = render(<OriginStory />);

    expect(container.querySelector('[id="story"]')).toBeNull();
  });

  it("counts the classes as over 100", () => {
    render(<OriginStory />);
    expect(
      screen.getByText(/over 100 classes taught at FractalU, our community university/i),
    ).toBeTruthy();
    expect(screen.queryByText(/over a hundred/i)).toBeNull();
  });

  it("renders the updated origin story paragraphs with preserved links", () => {
    render(<OriginStory />);
    expect(
      screen.getByText(
        "A fractal—a neighborhood campus—is a social template, like a church, college, or kibbutz.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "It integrates every part of a healthy adult life: work, hobbies, family, partying, and friendship. None of this is new. In our grandparents’ time, it was civic society—overlapping voluntary groups like unions, service clubs, churches, and neighborhood associations. A fractal is a modern structure for bringing that active community life back.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Fractal NYC was the first. In 2021, a small group of friends decided to live, learn, and build together here. What started as weekly dinners with 5-minute talks in a single apartment has grown into co-living houses across the city, multiple third spaces, and over 100 classes taught at FractalU, our community university.",
      ),
    ).toBeTruthy();
    const genevaLink = screen.getByRole("link", { name: /Fractal Geneva/i });
    const bostonLink = screen.getByRole("link", { name: /Fractal Boston/i });
    expect(genevaLink).toHaveAttribute("href", "https://fractalgva.ch/");
    expect(bostonLink).toHaveAttribute("href", "https://fractal.boston/");
    expect(genevaLink.closest("p")?.textContent).toBe(
      "Today, we also help other friend groups launch their own campuses—including Fractal Geneva, Fractal Boston, and half a dozen more worldwide.",
    );
    expect(
      screen.getByRole("link", { name: /Maximum New York/i }),
    ).toHaveAttribute("href", "https://www.maximumnewyork.com/about");
    expect(
      screen.getByRole("link", { name: /Close Reading NYC/i }),
    ).toHaveAttribute("href", "https://www.closereadingnyc.com/");
  });

  it("omits the removed Octant nav caption from the Hero", async () => {
    const { hook } = memoryLocation({ path: "/", static: true });
    render(
      <WouterRouter hook={hook}>
        <Hero />
      </WouterRouter>,
    );
    await screen.findByTestId("fractal-city-mock");
    expect(screen.queryByText(/Interact with the Octant/i)).toBeNull();
  });
});
