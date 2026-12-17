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
  it.each([320, 375, 1024, 1280])("renders directly and links each figure to its explanation at %ipx", (width) => {
    const { container } = openPage("/impact", width);
    expect(screen.getByRole("heading", { level: 1, name: "Fractal in numbers" })).toBeVisible();
    expect(screen.getByText("December 2026 update")).toHaveAttribute("datetime", "2026-12-01");
    expect(document.title).toBe("Fractal in numbers | Fractal NYC");
    expect(document.documentElement.style.getPropertyValue("--page-background")).toBe("var(--color-background)");
    expect(container.querySelector("[data-site-navbar]")).toBeInTheDocument();
    expect(container.querySelector("[data-site-footer]")).toBeInTheDocument();
    const highlights = screen.getByRole("link", { name: /AI Accelerator 67/ }).closest("ul")!;
    expect(highlights).toHaveClass("grid-cols-1", "lg:grid-cols-4");
    const jumps = within(highlights).getAllByRole("link");
    expect(jumps.map((jump) => jump.getAttribute("href"))).toEqual([
      "#enrollment", "#university", "#catalog", "#events",
    ]);
    for (const jump of jumps) {
      expect(container.querySelector(jump.getAttribute("href")!)).toHaveClass("scroll-mt-32");
    }
    expect(jumps[0]).toHaveAccessibleName(/AI Accelerator 67.*Students across 3 cohorts in 2026/);
    expect(jumps[1]).toHaveAccessibleName(/FractalU About 2,000 Course enrollments through Fall 2026/);
    expect(jumps[2]).toHaveAccessibleName(/Catalog listings 241.*11 semesters/);
    expect(jumps[3]).toHaveAccessibleName(/Community events About 1,000.*2022 to September 3, 2026/);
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

  it("deduplicates AI Accelerator seats and separates Bootcamp estimates from roster counts", () => {
    openPage("/impact");
    for (const [month, seats] of [["July", "25"], ["September", "23"], ["November", "29"]]) {
      expect(screen.getByText(`${month} 2026 cohort`).nextElementSibling).toHaveTextContent(seats);
    }
    expect(screen.getByText("67 students").parentElement).toHaveTextContent(/77 seats.*10 repeat enrollments/);
    expect(screen.getByText(/December 1, 2026 count/)).toHaveTextContent(/includes free seats and excludes staff and auditors.*completion/);
    expect(screen.getByText(/Payment records suggest/)).toHaveTextContent(
      /about 90 enrollments.*deposits.*6 cohort rosters document 78 attendees from summer 2024 through spring 2026.*Accelerator/,
    );
    expect(screen.queryByText(/121 people enrolled/)).not.toBeInTheDocument();
  });

  it("explains the FractalU enrollment estimate using the first five terms as a baseline", () => {
    openPage("/impact");
    expect(screen.getByText("about 2,000 course enrollments").parentElement).toHaveTextContent(/Fall 2026.*counts three times/);
    expect(screen.getByText(/By May 2025/)).toHaveTextContent(/62 instructors.*100\+ classes.*1,000\+ students.*first 5 semesters/);
    const summary = screen.getByText("How we estimate course enrollments");
    fireEvent.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
    expect(screen.getByText(/1,000 students across 123 early listings/)).toHaveTextContent(
      /8.1 enrollments per listing.*241 listings.*nearest hundred/,
    );
  });

  it("shows exact semester values outside the decorative bars and scales from zero to the largest listing count", () => {
    openPage("/impact");
    const chart = screen.getByRole("figure", { name: "FractalU catalog by semester" });
    expect(chart).toHaveTextContent("241 offerings listed over 11 semesters");
    expect(chart).toHaveTextContent(/partner courses.*canceled classes/);
    const rows = within(chart).getAllByRole("listitem");
    const counts = [4, 27, 30, 37, 25, 25, 17, 17, 16, 24, 19];
    expect(rows).toHaveLength(counts.length);
    expect(rows[0]).toHaveTextContent("Fall 2023");
    expect(rows.at(-1)).toHaveTextContent("Fall 2026");
    rows.forEach((row, index) => {
      expect(within(row).getByText(String(counts[index]))).toBeVisible();
      const bar = row.querySelector<HTMLElement>('[aria-hidden="true"] > span')!;
      expect(parseFloat(bar.style.width)).toBeCloseTo((counts[index] / 37) * 100);
    });
  });

  it("rounds the broader event estimate once and explains where sources overlap", () => {
    openPage("/impact");
    expect(screen.getByText("about 1,000 gatherings").parentElement).toHaveTextContent(/2022 through September 3, 2026/);
    expect(screen.getByRole("link", { name: "Sunday dinners" }).closest("dt")?.nextElementSibling).toHaveTextContent("About 50");
    expect(screen.getByRole("link", { name: "Merlin’s Place events" }).closest("dt")?.nextElementSibling).toHaveTextContent("250+");
    expect(screen.getByText("Campus calendar listings").nextElementSibling).toHaveTextContent("571");
    expect(screen.getByText("Additional Partiful invites").nextElementSibling).toHaveTextContent("About 100");
    expect(screen.getByText(/calendar and Partiful counts/)).toHaveTextContent(/May 2024 through September 3, 2026/);
    const summary = screen.getByText("How we checked for overlap");
    fireEvent.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
    expect(summary.closest("details")).toHaveTextContent(
      /3 calendar listings from April 2024.*titles, dates, hosts and locations.*101 invitations that appeared distinct/,
    );
    expect(summary.closest("details")).toHaveTextContent(/missed private events.*cancellations and duplicates/);
  });

  it("reports Luma registration coverage and membership with their September cutoff", () => {
    openPage("/impact");
    const table = screen.getByRole("table", { name: /recorded registrations/ });
    expect(table.closest("section")).toHaveTextContent(/Luma.*April 2024 through September 3, 2026/);
    expect(within(table).getByRole("row", { name: "Apr–Dec 2024 143 2,686" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "2025 219 6,259" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "Jan–Sep 3, 2026 212 3,632" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "Total 574 12,577" })).toBeInTheDocument();
    expect(screen.getByText(/Of 574 past listings/)).toHaveTextContent(
      /391 showed one or more signups.*more than once.*don’t confirm attendance/,
    );
    expect(screen.getByText(/From June 2024 through September 3, 2026/)).toHaveTextContent(/at least 147 people.*excludes day passes/);
    expect(screen.getByText(/original apartment building/)).toHaveTextContent(/40\+ Fractal residents.*10 more co-living houses/);
    expect(screen.getByRole("link", { name: "co-living houses" })).toHaveAttribute("href", "/co-living");
  });

  it("links to public sources for the snapshot and independent projects", () => {
    openPage("/impact");
    expect(screen.getByText(/Three independent projects/)).toBeVisible();
    const sources = {
      "One student’s income story": "https://andrewjrose.substack.com/p/how-harrison-3xed-his-income-in-7",
      "first 5 semesters": "https://prigoose.substack.com/p/how-to-start-a-university",
      "Semester archives": "https://fractaluniversity.substack.com/archive",
      "Sunday dinners": "https://tweets.malcolmocean.com/threads/first-follower-dinner-parties/",
      "Merlin’s Place events": "https://supernuclear.substack.com/p/case-study-merlins-place",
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
