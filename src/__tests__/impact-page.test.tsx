import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";

vi.mock("@/components/three/FractalCityScene", () => ({ FractalCityScene: () => null }));
vi.mock("@/components/gallery/PhotoGallery", () => ({ PhotoGallery: () => null }));

function openPage(path: string, width = 375) {
  vi.stubGlobal("innerWidth", width);
  window.history.replaceState(null, "", path);
  return render(<App />);
}

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

describe("Impact dashboard", () => {
  it.each([320, 375, 1024, 1280])("renders six plain label and number pairs at %ipx", (width) => {
    const { container } = openPage("/impact", width);
    expect(screen.getByRole("heading", { level: 1, name: "Fractal in numbers" })).toBeVisible();
    expect(document.title).toBe("Fractal in numbers | Fractal NYC");
    expect(document.documentElement.style.getPropertyValue("--page-background")).toBe("var(--color-background)");
    expect(container.querySelector("[data-site-navbar]")).toBeInTheDocument();
    expect(container.querySelector("[data-site-footer]")).toBeInTheDocument();

    const figures = container.querySelector("dl")!;
    expect(figures).toHaveClass("grid-cols-1", "@min-[17rem]:grid-cols-2", "@min-[48rem]:lg:grid-cols-3");
    expect(figures.querySelector("a, button, svg, p")).toBeNull();
    expect(Array.from(figures.children, (pair) => [
      pair.querySelector("dt")?.textContent, pair.querySelector("dd")?.textContent,
    ])).toEqual([
      ["AI students", "150+"],
      ["FractalU students", "2,000+"],
      ["FractalU classes", "200+"],
      ["Community events", "1,000+"],
      ["Guest signups", "12,000+"],
      ["Residents to date", "200+"],
    ]);
    expect(screen.getByText("12,000+")).toHaveClass("whitespace-nowrap");
  });

  it("puts the student story directly between the figures and the only remaining section", () => {
    const { container } = openPage("/impact");
    const figures = container.querySelector("dl")!;
    const story = screen.getByRole("link", { name: "One student’s income story" });
    const projects = screen.getByRole("heading", { level: 2, name: "What grew out of Fractal" });
    expect(figures.nextElementSibling).toContainElement(story);
    expect(figures.nextElementSibling?.nextElementSibling).toContainElement(projects);
    expect(story).toHaveClass("underline");
    expect(screen.getAllByRole("heading")).toHaveLength(2);
    expect(container.querySelector("details, table, figure, time, a[href^='#']")).toBeNull();
    expect(container.querySelector("main")).not.toHaveTextContent(/Campus & co-living|How we count|semester|Luma/);
  });

  it.each([375, 1280])("keeps the single home link below the final callout and out of navigation at %ipx", (width) => {
    const { container } = openPage("/", width);
    const link = screen.getByRole("link", { name: "Impact dashboard" });
    expect(container.querySelectorAll('a[href="/impact"]')).toHaveLength(1);
    expect(link).toHaveAttribute("href", "/impact");
    expect(link).toHaveClass("min-h-11", "focus-visible:outline-2");
    const invitation = screen.getByText("Curious about Fractal?").closest("section")!;
    expect(invitation).toContainElement(link);
    expect(link).toAppearAfter(screen.getByRole("link", { name: "schedule a virtual chat with Ian" }));
    expect(link).toAppearBefore(container.querySelector("[data-site-footer]")!);
    const menu = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    for (const nav of screen.getAllByRole("navigation")) {
      expect(nav).not.toHaveTextContent(/impact/i);
      expect(nav.querySelector('a[href="/impact"]')).toBeNull();
    }
    fireEvent.click(menu);
    fireEvent.click(link);
    expect(window.location.pathname).toBe("/impact");
    expect(screen.getByRole("heading", { level: 1, name: "Fractal in numbers" })).toBeVisible();
  });

  it("links to public stories and the first-party Campus Accelerator archive", () => {
    openPage("/impact");
    expect(screen.getByText(/started a third space together/)).toBeVisible();
    const sources = {
      "One student’s income story": "https://andrewjrose.substack.com/p/how-harrison-3xed-his-income-in-7",
      "Maximum New York": "https://www.maximumnewyork.com/about",
      "Close Reading NYC": "https://closereadingnyc.substack.com/p/what-i-learned-at-fractal",
      "Merlin’s Place": "https://supernuclear.substack.com/p/case-study-merlins-place",
      Boston: "https://fractal.boston/",
      Geneva: "https://fractalgva.ch/",
    };
    for (const [name, href] of Object.entries(sources)) {
      const source = screen.getByRole("link", { name });
      expect(source).toHaveAttribute("href", href);
      expect(source).toHaveAttribute("target", "_blank");
      expect(source).toHaveAttribute("rel", "noopener noreferrer");
    }

    const accelerator = screen.getByRole("link", { name: "Fractal Campus Accelerator" });
    expect(accelerator).toHaveAttribute("href", "/cap");
    expect(accelerator).not.toHaveAttribute("target");
    fireEvent.click(accelerator);
    expect(window.location.pathname).toBe("/cap");
    expect(screen.getByText("Historical archive")).toBeVisible();
  });
});
