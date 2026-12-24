import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";

// ═══════════════════════════════════════════════════════════════════════════
// Mocks
// ═══════════════════════════════════════════════════════════════════════════

vi.mock("@/components/three/FractalCityScene", () => ({
  FractalCityScene: () => <div data-testid="fractal-city-mock" />,
}));

import { CoLivingPage } from "@/pages/CoLivingPage";

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function renderCoLiving() {
  const { hook } = memoryLocation({ path: "/co-living", static: true });
  return render(
    <WouterRouter hook={hook}>
      <CoLivingPage />
    </WouterRouter>,
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Page content structure (content port: Visit → Co-Living)
// ═══════════════════════════════════════════════════════════════════════════

describe("Co-Living page — content", () => {
  it("should display the SectorHeader with monogram CL and name 'Fractal Co-Living'", () => {
    renderCoLiving();
    // "CL" is the Co-Living monogram and is unique to the SectorHeader.
    expect(screen.getByText("CL")).toBeTruthy();
    // The SectorHeader name renders the full "Fractal Co-Living" label.
    expect(screen.getByText("Fractal Co-Living")).toBeTruthy();
  });

  it("should display the main heading 'Live Near Your Friends'", () => {
    renderCoLiving();
    expect(screen.getByText(/Live Near Your Friends/i)).toBeTruthy();
  });

  it("uses the Campus-aligned hero column without capping the page gutter", () => {
    renderCoLiving();

    const heading = screen.getByText("Live Near Your Friends");
    const heroColumn = heading.closest(".max-w-4xl");
    expect(heroColumn).toBeTruthy();
    expect(heroColumn).toHaveClass("mx-auto", "text-center");

    const gutterShell = heroColumn!.closest(".page-gutter");
    expect(gutterShell).toBeTruthy();
    expect(gutterShell).toHaveClass("w-full");
    expect(gutterShell).not.toHaveClass("max-w-2xl");

    const subtitle = screen.getByText(
      /Fractal is an extended network of friends living in shared homes/,
    );
    expect(heroColumn).toContainElement(subtitle);
    expect(subtitle).toHaveClass("max-w-2xl", "mx-auto");
  });

  it("should have a housing-interest-form Airtable link", () => {
    renderCoLiving();
    const formLink = screen.getByText("housing interest form");
    const anchor = formLink.closest("a");
    expect(anchor).toBeTruthy();
    expect(anchor!.getAttribute("href")).toContain("airtable.com");
  });

  it("should render the 'Visiting NYC?' callout", () => {
    const { container } = renderCoLiving();
    const label = screen.getByText("Visiting NYC?");
    const callout = label.closest<HTMLElement>(".rounded-md")!;
    const scope = callout.closest<HTMLElement>("[data-component-colorway]")!;

    expect(scope).toHaveAttribute("data-component-colorway", "co-living");
    expect(scope).toHaveAttribute("data-component-surface", "paper");
    expect(scope.style.backgroundColor).toBe("transparent");
    expect(scope).not.toHaveClass("bg-transparent");
    expect(callout).toHaveClass("bg-background", "rounded-md", "border");
    expect(callout.querySelectorAll('svg[width="30"][height="30"]')).toHaveLength(4);
    expect(container.querySelectorAll("a[data-outbound-link] svg")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "housing interest form" })).toHaveAttribute(
      "href",
      "https://airtable.com/appDkSh1TsmjHzacK/shrbrfFHeMTcSJ9dd",
    );
  });

  it("links the Chinatown map marker to Commonwell", () => {
    renderCoLiving();

    const commonwellLink = screen.getByText("Commonwell").closest("a");
    expect(commonwellLink).toHaveAttribute("href", "https://www.commonwell.nyc/");
    expect(commonwellLink).toHaveAttribute("target", "_blank");
    expect(commonwellLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.queryByText("Homebrew")).not.toBeInTheDocument();
  });

  it("links the Williamsburg Lighthouse marker to lighthouse.nyc", () => {
    renderCoLiving();

    const lighthouseLink = screen.getByText("Lighthouse").closest("a");
    expect(lighthouseLink).toHaveAttribute("href", "https://lighthouse.nyc/");
    expect(lighthouseLink).toHaveAttribute("target", "_blank");
    expect(lighthouseLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(lighthouseLink).toHaveTextContent("Williamsburg");
  });

  it("shows Penelope House in Park Slope without an outbound link", () => {
    renderCoLiving();

    const name = screen.getByText("Penelope House");
    expect(name.closest("a")).toBeNull();
    expect(name.parentElement).toHaveTextContent("Park Slope");
  });

  it("does not show Bergen House on the Where We Live map", () => {
    renderCoLiving();
    expect(screen.queryByText("Bergen House")).not.toBeInTheDocument();
    expect(screen.queryByText("Boerum Hill")).not.toBeInTheDocument();
  });

  it("should use a full-viewport-height top-aligned layout (mobile-first)", () => {
    const { container } = renderCoLiving();
    // Content wrapper is a full-viewport flex column, top-aligned (justify-start).
    const centeredSection = container.querySelector(
      ".min-h-screen.flex.flex-col.items-center.justify-start",
    );
    expect(centeredSection).toBeTruthy();
  });

  it("renders the Life at Fractal video section with the YouTube trailer and both Instagram Reels", () => {
    renderCoLiving();

    const heading = screen.getByRole("heading", { name: "Life at Fractal" });
    const contentColumn = heading.closest(".max-w-3xl");
    expect(contentColumn).toBeTruthy();
    expect(contentColumn!.parentElement).toHaveClass("max-w-7xl", "mx-auto", "page-gutter");

    const playButton = screen.getByRole("button", {
      name: "Play Fractal: An Experiment in Living (Trailer)",
    });
    expect(playButton).toBeTruthy();

    fireEvent.click(playButton);
    const trailer = screen.getByTitle("Fractal: An Experiment in Living (Trailer)");
    expect(trailer.tagName).toBe("IFRAME");
    expect(trailer).toHaveAttribute(
      "src",
      "https://www.youtube.com/embed/3HCyNaxEzU0?rel=0&autoplay=1",
    );
    expect(trailer).toHaveAttribute("allowfullscreen");

    const cohousingPreview = screen.getByRole("link", {
      name: "Watch Cohousing in New York reel preview on Instagram (opens in a new tab)",
    });
    expect(cohousingPreview).toHaveAttribute(
      "href",
      "https://www.instagram.com/reel/DP0736mkfO1/",
    );
    expect(cohousingPreview).toHaveAttribute("target", "_blank");
    expect(cohousingPreview).toHaveAttribute("rel", "noopener noreferrer");
    expect(cohousingPreview.querySelector("video")).toHaveAttribute(
      "src",
      "/videos/co-living/reel-cohousing-nyc.mp4",
    );

    const cohousingWatch = screen.getByRole("link", {
      name: "Watch Cohousing in New York on Instagram (opens in a new tab)",
    });
    expect(cohousingWatch).toHaveAttribute(
      "href",
      "https://www.instagram.com/reel/DP0736mkfO1/",
    );
    expect(cohousingWatch).toHaveAttribute("target", "_blank");
    expect(cohousingWatch).toHaveAttribute("rel", "noopener noreferrer");

    const karaokePreview = screen.getByRole("link", {
      name: "Watch Karaoke at Merlin's Place reel preview on Instagram (opens in a new tab)",
    });
    expect(karaokePreview).toHaveAttribute(
      "href",
      "https://www.instagram.com/reel/DhCW1jCvBnv/",
    );
    expect(karaokePreview).toHaveAttribute("target", "_blank");
    expect(karaokePreview).toHaveAttribute("rel", "noopener noreferrer");
    expect(karaokePreview.querySelector("video")).toHaveAttribute(
      "src",
      "/videos/co-living/reel-live-band-karaoke.mp4",
    );

    const karaokeWatch = screen.getByRole("link", {
      name: "Watch Karaoke at Merlin's Place on Instagram (opens in a new tab)",
    });
    expect(karaokeWatch).toHaveAttribute(
      "href",
      "https://www.instagram.com/reel/DhCW1jCvBnv/",
    );
    expect(karaokeWatch).toHaveAttribute("target", "_blank");
    expect(karaokeWatch).toHaveAttribute("rel", "noopener noreferrer");

    const merlinsPlace = screen.getByRole("link", {
      name: "Merlin's Place (opens in a new tab)",
    });
    expect(merlinsPlace).toHaveAttribute(
      "href",
      "https://merlins-place.ulyart.chatgpt.site",
    );
    expect(merlinsPlace).toHaveAttribute("target", "_blank");
    expect(merlinsPlace).toHaveAttribute("rel", "noopener noreferrer");
    expect(merlinsPlace.closest("p")).toHaveTextContent("Karaoke at Merlin's Place");
    expect(screen.queryByText("Live Band Karaoke")).not.toBeInTheDocument();
    expect(merlinsPlace.closest("a")?.querySelector("a")).toBeNull();
    expect(karaokePreview.closest("article")?.querySelectorAll("a a")).toHaveLength(0);

    // Featured trailer appears before the two Instagram Reels in DOM order.
    expect(
      trailer.compareDocumentPosition(cohousingPreview) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      cohousingPreview.compareDocumentPosition(karaokePreview) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
