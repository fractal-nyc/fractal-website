import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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
  it.each([320, 375, 1280])("renders directly and links each figure to its explanation at %ipx", (width) => {
    const { container } = openPage("/impact", width);
    expect(screen.getByRole("heading", { level: 1, name: "Fractal in numbers" })).toBeVisible();
    expect(screen.getByText("As of September 3, 2026")).toHaveAttribute("datetime", "2026-09-03");
    expect(document.title).toBe("Fractal in numbers | Fractal NYC");
    expect(document.documentElement.style.getPropertyValue("--page-background")).toBe("var(--color-background)");
    expect(container.querySelector("[data-site-navbar]")).toBeInTheDocument();
    expect(container.querySelector("[data-site-footer]")).toBeInTheDocument();
    const highlights = screen.getByRole("link", { name: /Unique students 121/ }).closest("ul")!;
    expect(highlights).toHaveClass("grid-cols-1", "lg:grid-cols-4");
    const jumps = within(highlights).getAllByRole("link");
    expect(jumps.map((jump) => jump.getAttribute("href"))).toEqual([
      "#enrollment", "#university", "#university", "#events",
    ]);
    for (const jump of jumps) {
      expect(container.querySelector(jump.getAttribute("href")!)).toHaveClass("scroll-mt-32");
    }
    expect(jumps[1]).toHaveAccessibleName(/FractalU students 1,000\+.*may include repeats/);
    expect(jumps[2]).toHaveAccessibleName(/Classes taught 100\+.*May 2025/);
    expect(jumps[3]).toHaveAccessibleName(/Events listed 574.*April 2024/);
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

  it("counts overlapping enrollments once and distinguishes them from university participation", () => {
    openPage("/impact");
    for (const [label, count] of [["Fractal Bootcamp", "90"], ["Fractal AI Accelerator", "34"], ["Enrolled in both", "3"]]) {
      expect(screen.getByText(label).nextElementSibling).toHaveTextContent(count);
    }
    expect(screen.getByText("121 people enrolled.").parentElement).toHaveTextContent(/both programs once.*Fall enrollment was still open/);
    expect(screen.getByText(/We started with 4 classes/)).toHaveTextContent(/62 instructors.*100\+ classes.*5 semesters.*1,000\+ students.*more than once/);
  });

  it("shows exact semester values outside the decorative bars and scales from zero to the largest listing count", () => {
    openPage("/impact");
    const chart = screen.getByRole("figure", { name: "FractalU catalog by semester" });
    expect(chart).toHaveTextContent("213 offerings listed over 10 semesters");
    expect(chart).toHaveTextContent(/partner courses.*canceled classes/);
    const rows = within(chart).getAllByRole("listitem");
    const counts = [4, 27, 30, 37, 25, 26, 17, 13, 14, 20];
    expect(rows).toHaveLength(counts.length);
    expect(rows[0]).toHaveTextContent("Fall 2023");
    expect(rows.at(-1)).toHaveTextContent("Summer 2026");
    rows.forEach((row, index) => {
      expect(within(row).getByText(String(counts[index]))).toBeVisible();
      const bar = row.querySelector<HTMLElement>('[aria-hidden="true"] > span')!;
      expect(parseFloat(bar.style.width)).toBeCloseTo((counts[index] / 37) * 100);
    });
  });

  it("reports the calendar’s partial registration coverage and cumulative community counts", () => {
    openPage("/impact");
    const table = screen.getByRole("table", { name: /recorded registrations/ });
    expect(within(table).getByRole("row", { name: "Apr–Dec 2024 143 2,686" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "2025 219 6,259" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "Jan–Sep 3, 2026 212 3,632" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "Total 574 12,577" })).toBeInTheDocument();
    expect(screen.getByText(/391 of 574/)).toHaveTextContent(/more than once.*don’t confirm attendance/);
    expect(screen.getByText(/Since June 2024/)).toHaveTextContent(/at least 147 people.*excludes day passes/);
    expect(screen.getByText(/original apartment building/)).toHaveTextContent(/40\+ Fractal residents.*10 more co-living houses/);
    expect(screen.getByRole("link", { name: "co-living houses" })).toHaveAttribute("href", "/co-living");
  });

  it("links to public sources for the snapshot and independent projects", () => {
    openPage("/impact");
    expect(screen.getByText(/Three independent projects/)).toBeVisible();
    const sources = {
      "One student’s income story": "https://andrewjrose.substack.com/p/how-harrison-3xed-his-income-in-7",
      "How to start a university": "https://prigoose.substack.com/p/how-to-start-a-university",
      "Semester archives": "https://fractaluniversity.substack.com/archive",
      "NYC events calendar": "https://lu.ma/nyc-tech",
      "Maximum New York": "https://www.maximumnewyork.com/about",
      "Close Reading NYC": "https://closereadingnyc.substack.com/p/what-i-learned-at-fractal",
      "Merlin’s Place": "https://supernuclear.substack.com/p/case-study-merlins-place",
      "Fractal Campus Accelerator": "https://fractalnyc.substack.com/p/announcing-the-fractal-campus-accelerator",
    };
    for (const [name, href] of Object.entries(sources)) {
      const source = screen.getByRole("link", { name });
      expect(source).toHaveAttribute("href", href);
      expect(source).toHaveAttribute("target", "_blank");
      expect(source).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});
