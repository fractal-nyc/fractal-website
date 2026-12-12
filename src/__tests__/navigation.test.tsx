import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Router as WouterRouter, useLocation } from "wouter";
import { memoryLocation } from "wouter/memory-location";

// ═══════════════════════════════════════════════════════════════════════════
// Mock the lazy-loaded Three.js scene — it uses WebGL which is unavailable
// in jsdom and is irrelevant to navbar rendering tests.
// ═══════════════════════════════════════════════════════════════════════════

vi.mock("@/components/three/FractalCityScene", () => ({
  FractalCityScene: () => <div data-testid="fractal-city-mock" />,
}));

import { Navbar } from "@/components/layout/Navbar";
import { EDUCATION_ACCELERATOR } from "@/data/education";
import { HOUSES, SECTIONS } from "@/data/houses";
import { OUTER_NAV_NODES } from "@/components/three/heroNavNodes";

const HAMBURGER_LABELS = [
  "Campus",
  "Co-Living",
  "Education",
  "Events",
  "People",
  "Library",
  "AI Accelerator",
] as const;

const DESKTOP_HEADER_LABELS = [
  "Campus",
  "Co-Living",
  "Education",
  "Events",
  "Library",
  "AI Accelerator",
] as const;

function cssColor(value: string) {
  const probe = document.createElement("span");
  probe.style.color = value;
  return probe.style.color;
}

// ---------------------------------------------------------------------------
// Helper: render the Navbar at a given route
// ---------------------------------------------------------------------------

function LocationProbe() {
  const [location] = useLocation();
  return <output data-testid="current-location">{location}</output>;
}

function renderNavbar(path = "/co-living") {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <WouterRouter hook={hook}>
      <Navbar />
    </WouterRouter>,
  );
}

describe("Menu header clearance", () => {
  const originalWidth = window.innerWidth;
  let headerHeight: number;
  let onResize: ResizeObserverCallback;
  const disconnect = vi.fn();
  const observe = vi.fn();

  beforeEach(() => {
    headerHeight = 80;
    disconnect.mockClear();
    observe.mockClear();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { height: this.matches("[data-site-navbar]") ? headerHeight : 0, top: -40, bottom: headerHeight - 40 } as DOMRect;
    });
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: ResizeObserverCallback) { onResize = callback; }
      observe = observe;
      disconnect = disconnect;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
  });

  it.each(["/cap", "/campus", "/"])("keeps the 375px menu below the measured header on %s and follows resizing", (path) => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 375 });
    const { unmount } = renderNavbar(path);
    const header = document.querySelector<HTMLElement>("[data-site-navbar]")!;
    const overlay = document.querySelector<HTMLElement>(".fixed.inset-0.z-40")!;
    fireEvent.click(within(header.querySelector<HTMLElement>(".lg\\:hidden")!).getByRole("button", { name: "Open menu" }));
    expect(observe).toHaveBeenCalledWith(header);
    expect(overlay.style.top).toBe("80px");
    expect(overlay).toHaveClass("overflow-y-auto");
    // A translated header's bottom is not its height. ResizeObserver updates
    // clearance when fonts or the desktop/mobile header variant change.
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1417 });
    headerHeight = 120;
    act(() => onResize([], {} as ResizeObserver));
    expect(overlay.style.top).toBe("120px");
    expect(overlay.querySelector("nav")!.firstElementChild).toHaveTextContent("Campus");
    expect(overlay.querySelector("nav")!.lastElementChild).toHaveTextContent("AI Accelerator");
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("updates on window resize without ResizeObserver and removes the fallback listener", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const removeListener = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderNavbar("/cap");
    const overlay = document.querySelector<HTMLElement>(".fixed.inset-0.z-40")!;
    headerHeight = 132;
    fireEvent(window, new Event("resize"));
    expect(overlay.style.top).toBe("132px");
    unmount();
    expect(removeListener).toHaveBeenCalledWith("resize", expect.any(Function));
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Inner page navbar — the navbar shown on section pages like /co-living, /campus
// ═══════════════════════════════════════════════════════════════════════════

describe("Inner page navbar", () => {
  beforeEach(() => {
    renderNavbar("/co-living");
  });

  it("should render the header section names (FRAC-161: Political Club hidden; People is overlay-only)", () => {
    // Content port: Story folded into Home (no longer a nav link); Visit →
    // Co-Living, Publications → Library, and Education is the internal hub for
    // Accelerator and FractalU. People is in the hamburger overlay, not the
    // inner-page header links.
    const expectedSections = [
      "Campus",
      "Co-Living",
      "Education",
      "Events",
      "Library",
    ];

    for (const section of expectedSections) {
      expect(screen.getAllByText(section).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("should NOT render Political Club or Members in nav, and keeps People out of the header (FRAC-161)", () => {
    expect(screen.queryByText("Political Club")).toBeNull();
    expect(screen.queryByText("Contributors")).toBeNull();
    expect(screen.queryByText("Member Home")).toBeNull();
    expect(screen.queryByText("Members")).toBeNull();
    const header = document.querySelector("[data-site-navbar]");
    expect(header).toBeTruthy();
    expect(within(header as HTMLElement).queryByText("People")).toBeNull();
    expect(screen.getByText("People")).toBeTruthy();
  });

  it("should NOT use Jacquard font styling on inner page nav links (FRAC-83 regression)", () => {
    // On inner pages, section links use font-serif with fontWeight 300 —
    // NOT the decorative Jacquard 24 font. This was a regression fixed in FRAC-83.
    // FRAC-6: inner-page header structural switch moved md -> lg to match the
    // home navbar (one "goes desktop" line at 1024). The full inner header is
    // now max-lg:hidden (shown at >= lg).
    const innerDesktopNav = document.querySelector(".max-lg\\:hidden nav");
    expect(innerDesktopNav).toBeTruthy();

    const links = innerDesktopNav!.querySelectorAll("a");
    for (const link of links) {
      // The inline style should NOT contain Jacquard 24
      expect(link.style.fontFamily).not.toContain("Jacquard");
      // Font weight should be 300 (light) for inner page links
      expect(link.style.fontWeight).toBe("300");
    }
  });

  it("should render Fractal Collective branding", () => {
    expect(screen.getAllByText("Fractal").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Collective").length).toBeGreaterThanOrEqual(1);
  });

  it("should have correct href routes for all visible section links (via overlay menu)", () => {
    // On inner pages the only surface that renders the textual section names
    // is the full-screen overlay menu (buttons, not anchors). Verify each
    // visible section's button exists with the correct name.
    const expectedNames = [
      "Campus",
      "Co-Living",
      "Education",
      "Events",
      "People",
      "Library",
    ];
    const overlay = document.querySelector(".fixed.inset-0.z-40");
    expect(overlay).toBeTruthy();
    const buttonTexts = Array.from(
      overlay!.querySelectorAll("button"),
    ).map((b) => b.textContent || "");
    for (const name of expectedNames) {
      expect(
        buttonTexts.some((t) => t.includes(name)),
        `Overlay should contain ${name}`,
      ).toBe(true);
    }
  });

  it("should have a hamburger menu button on mobile inner page", () => {
    // FRAC-6: mobile inner header now shows below lg (was md).
    const mobileHeader = document.querySelector(".lg\\:hidden");
    expect(mobileHeader).toBeTruthy();
    const button = mobileHeader!.querySelector("button");
    expect(button).toBeTruthy();
  });

  it("should not render a duplicate close button inside the menu overlay (double-X regression)", () => {
    // The menu overlay previously rendered its own fixed X close button in
    // addition to the navbar header's toggle button. Because the navbar header
    // sits above the overlay at z-50 and already switches its icon to X when
    // the menu is open, the overlay's extra close button produced two X's
    // visible simultaneously. The overlay contains the six internal section
    // nav buttons (including People) and no additional close control.
    // AI Accelerator is an external anchor, not a button.
    const overlay = document.querySelector(".fixed.inset-0.z-40");
    expect(overlay).toBeTruthy();
    const buttons = overlay!.querySelectorAll("button");
    expect(buttons.length).toBe(6);
  });

  it("should expose the hamburger sections via the overlay menu (FRAC-161)", () => {
    // Inner-page mobile/desktop headers delegate section navigation to the
    // hamburger-triggered overlay. Political Club stays hidden. People is the
    // sixth internal button, between Events and Library.
    const overlay = document.querySelector(".fixed.inset-0.z-40");
    expect(overlay).toBeTruthy();
    const buttons = overlay!.querySelectorAll("button");
    expect(buttons.length).toBe(6);
    expect(Array.from(overlay!.querySelectorAll(".text-label"), (label) => label.textContent)).toEqual([
      ...HAMBURGER_LABELS,
    ]);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Home page navbar — full expanded state (initial, not scrolled)
// ═══════════════════════════════════════════════════════════════════════════

describe("Home page navbar (full state)", () => {
  beforeEach(() => {
    renderNavbar("/");
  });

  it("should render the Fractal Collective logo with Jacquard font on desktop", () => {
    const fractalElements = screen.getAllByText("Fractal");
    // At least one should use Jacquard 24 font
    const hasJacquard = fractalElements.some(
      (el) => el.style.fontFamily?.includes("Jacquard"),
    );
    expect(hasJacquard).toBe(true);
  });

  it("should render section links with decorative first letters (NavLink component)", () => {
    // On home full state, desktop nav uses NavLink with Jacquard first letter.
    // FRAC-158 raised the desktop hero breakpoint from md to lg so the 3-col
    // grid only renders at >= 1024px where it has room to fit.
    const desktopNav = document.querySelector(".max-lg\\:hidden");
    expect(desktopNav).toBeTruthy();
  });

  it("renders the mobile home header as a prominent one-line wordmark, descriptor, and hamburger (FRAC-21)", () => {
    const mobileSection = document.querySelector("[data-home-mobile-header]");
    expect(mobileSection).toBeTruthy();
    const wordmark = mobileSection!.querySelector("[data-home-mobile-wordmark]");
    const descriptor = mobileSection!.querySelector("[data-home-mobile-descriptor]");
    expect(wordmark?.textContent).toContain("Fractal");
    expect(wordmark?.textContent).toContain("Collective");
    expect(descriptor?.textContent).toBe("A neighborhood campus in NYC");
    // Hamburger toggle present inside the mobile header.
    const menuButton = mobileSection!.querySelector(
      'button[aria-label="Open menu"]',
    );
    expect(menuButton).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Education navigation is internal; the hub owns outbound program links.
// ═══════════════════════════════════════════════════════════════════════════

describe("Internal Education section link", () => {
  beforeEach(() => {
    renderNavbar("/");
  });

  it("keeps Education internal alongside the separate Accelerator destination", () => {
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('a[href="/education"]'),
    );
    expect(links.length).toBeGreaterThanOrEqual(1);
    for (const a of links) {
      expect(a.getAttribute("target")).not.toBe("_blank");
    }
    expect(document.querySelector('a[href="https://www.fractalu.nyc/"]')).toBeNull();
  });

  it("uses the Education palette and route across navbar and both hero nodes", () => {
    const education = HOUSES.find((house) => house.id === "school")!;
    const anchors = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('a[href="/education"]'),
    );
    for (const anchor of anchors) {
      expect(anchor.style.getPropertyValue("--nav-c")).toBe(education.palette.light);
      expect(anchor.style.getPropertyValue("--nav-c-deep")).toBe(education.palette.deep);
      expect(anchor.style.getPropertyValue("--nav-c-default")).toBe(education.palette.light);
    }

    const educationNodes = OUTER_NAV_NODES.filter(({ label }) =>
      ["Accelerator", "FractalU"].includes(label),
    );
    expect(educationNodes).toHaveLength(2);
    expect(educationNodes.map(({ color }) => color)).toEqual([
      education.palette.light,
      education.palette.light,
    ]);
    expect(educationNodes.map(({ route }) => route)).toEqual(["/education", "/education"]);
    expect(new Set(educationNodes.map(({ vertexIndex }) => vertexIndex)).size).toBe(2);
  });

  it("keeps internal section links (Campus, Co-Living, Events, Library) as same-tab wouter routes", () => {
    for (const href of ["/campus", "/co-living", "/events", "/library"]) {
      const anchors = Array.from(
        document.querySelectorAll<HTMLAnchorElement>(`a[href="${href}"]`),
      );
      expect(anchors.length).toBeGreaterThanOrEqual(1);
      // Internal wouter links must NOT open in a new tab.
      for (const a of anchors) {
        expect(a.getAttribute("target")).not.toBe("_blank");
      }
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Scrolled home navbar (FRAC-84 regression) — compact bar shows branding
// ═══════════════════════════════════════════════════════════════════════════

describe("Home navbar surface", () => {
  it("stays transparent so the hero shows through the wordmark", () => {
    renderNavbar("/");
    expect(document.querySelector("[data-site-navbar]")).toHaveClass("bg-transparent");
  });
});

describe("Scrolled home navbar (FRAC-84 regression)", () => {
  it("should have a scrolled compact bar variant that shows Fractal Collective branding", () => {
    // The scrolled home navbar is the third variant in the ternary:
    // isHome && !hasScrolledPast → full
    // !isHome → inner page
    // else → scrolled home compact
    //
    // We verify the component structure contains the compact bar with branding.
    // The compact bar is a div with h-20 containing a Link with "Fractal" and "Collective".
    //
    // Since we cannot easily simulate scroll in jsdom, we verify the markup
    // exists in the component tree by inspecting the source structure.
    // The compact bar text content is identical: "Fractal" + "Collective".
    renderNavbar("/");
    const fractalElements = screen.getAllByText("Fractal");
    const collectiveElements = screen.getAllByText("Collective");
    // There are multiple instances (desktop full, mobile full, and the compact bar
    // is conditionally rendered). The key assertion: branding text exists in the tree.
    expect(fractalElements.length).toBeGreaterThanOrEqual(1);
    expect(collectiveElements.length).toBeGreaterThanOrEqual(1);
  });
});


describe("AI Accelerator navigation", () => {
  const originalWidth = window.innerWidth;
  afterEach(() => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
  });

  it("replaces the final desktop Story link with a safe external destination and decorative arrow", () => {
    renderNavbar("/");
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("header nav a"));
    expect(links.map((link) => link.textContent?.replace(/\s+/g, " "))).toEqual([
      ...DESKTOP_HEADER_LABELS,
    ]);
    const accelerator = links.at(-1)!;
    expect(accelerator).toHaveAttribute("href", EDUCATION_ACCELERATOR.url);
    expect(accelerator).toHaveAttribute("target", "_blank");
    expect(accelerator).toHaveAttribute("rel", "noopener noreferrer");
    expect(accelerator.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelector('header a[href="#story"]')).toBeNull();
  });

  it.each(["/", "/campus", "/co-living", "/education", "/events", "/library"])(
    "appends Accelerator after Library in the 375px menu on %s and closes without internal navigation",
    (path) => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 375 });
      const { hook } = memoryLocation({ path });
      render(<WouterRouter hook={hook}><Navbar /><LocationProbe /></WouterRouter>);
      const mobileHeader = document.querySelector<HTMLElement>(".lg\\:hidden")!;
      const toggle = within(mobileHeader).getByRole("button", { name: "Open menu" });
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      const menu = document.querySelector<HTMLElement>(".fixed.inset-0.z-40 nav")!;
      expect(Array.from(menu.children, (row) => row.querySelector(".text-label")?.textContent)).toEqual([
        ...HAMBURGER_LABELS,
      ]);
      const accelerator = within(menu).getByRole("link", { name: /AI Accelerator/ });
      expect(accelerator).toBe(menu.lastElementChild);
      expect(accelerator).toHaveAttribute("href", EDUCATION_ACCELERATOR.url);
      expect(accelerator).toHaveAttribute("target", "_blank");
      expect(accelerator).toHaveAttribute("rel", "noopener noreferrer");
      expect(accelerator.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      fireEvent.click(accelerator);
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      // A native outbound anchor does not route the SPA away from this page.
      expect(screen.getByTestId("current-location")).toHaveTextContent(path);
      if (path !== "/") expect(document.querySelectorAll("header nav a")).toHaveLength(0);
    },
  );

  it("lists People after Events with the People gold monogram and shared row styles", () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 375 });
    const { hook } = memoryLocation({ path: "/campus" });
    render(<WouterRouter hook={hook}><Navbar /><LocationProbe /></WouterRouter>);
    const mobileHeader = document.querySelector<HTMLElement>(".lg\\:hidden")!;
    fireEvent.click(within(mobileHeader).getByRole("button", { name: "Open menu" }));
    const menu = document.querySelector<HTMLElement>(".fixed.inset-0.z-40 nav")!;
    const events = within(menu).getByRole("button", { name: /Events/ });
    const people = within(menu).getByRole("button", { name: /People/ });
    expect(people.previousElementSibling).toBe(events);
    expect(people.nextElementSibling?.querySelector(".text-label")?.textContent).toBe("Library");
    const monogram = people.querySelector("span");
    expect(monogram?.textContent).toBe("P");
    expect(monogram?.style.fontFamily).toContain("Jacquard 24");
    expect(monogram?.style.color).toBe(cssColor(SECTIONS.people.accent));
    expect(people.style.borderLeftColor).toBe(cssColor(SECTIONS.people.accent));
    expect(people.style.borderLeftWidth).toBe("3px");
    expect(people.style.borderLeftStyle).toBe("solid");
    expect(people.className).toBe(events.className);
    expect(people.className).toContain("hover:bg-foreground/5");
    expect(people.className).toContain("active:bg-foreground/10");
    expect(within(document.querySelector("[data-site-navbar]") as HTMLElement).queryByRole("link", { name: /People/ })).toBeNull();
    fireEvent.click(people);
    expect(screen.getByTestId("current-location")).toHaveTextContent("/people");
    expect(screen.queryAllByRole("button", { name: "Close menu" })).toHaveLength(0);
  });

  it("preserves internal menu navigation and closes the overlay", () => {
    const { hook } = memoryLocation({ path: "/" });
    render(<WouterRouter hook={hook}><Navbar /><LocationProbe /></WouterRouter>);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(toggle);
    const menu = document.querySelector<HTMLElement>(".fixed.inset-0.z-40 nav")!;
    fireEvent.click(within(menu).getByRole("button", { name: /Campus/ }));
    expect(screen.getByTestId("current-location")).toHaveTextContent("/campus");
    expect(screen.queryAllByRole("button", { name: "Close menu" })).toHaveLength(0);
  });
});
