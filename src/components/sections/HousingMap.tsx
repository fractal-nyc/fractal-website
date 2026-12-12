import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { HOUSES } from "@/data/houses";

// The marker chip/dot border + area label draw the Co-Living house accent.
// These strings are raw DOM handed to Leaflet's `L.divIcon`, where CSS `var()`
// resolves fine (the nodes live under :root) but a hex must be a real value —
// so the color is sourced from the canonical house palette, not hand-typed.
const HOUSE_COLOR = HOUSES.find((h) => h.id === "neighborhood")!.palette.deep;

type Side = "left" | "right" | "top" | "bottom";
type House = {
  name: string;
  area: string;
  lat: number;
  lng: number;
  side: Side; // which side of the pin the label chip sits on
  url?: string;
};

// Ported verbatim from the Claude design's `setupHousingMap()`. The design flips
// McKibbin to "bottom" when narrow; at phone width every marker is dot-only
// (side is irrelevant), so the wide-layout "right" is kept as the base value.
const HOUSE_LOCATIONS: House[] = [
  { name: "Commonwell", area: "Chinatown", lat: 40.7158, lng: -73.997, side: "top", url: "https://www.commonwell.nyc/" },
  { name: "Canopy", area: "FiDi", lat: 40.7075, lng: -74.0113, side: "bottom" },
  { name: "Lighthouse", area: "Williamsburg", lat: 40.718215, lng: -73.948206, side: "top", url: "https://lighthouse.nyc/" },
  { name: "Moon House", area: "Williamsburg", lat: 40.7118, lng: -73.944, side: "bottom" },
  { name: "The McKibbin Lofts", area: "East Williamsburg", lat: 40.706, lng: -73.9337, side: "right", url: "https://merlins-place.ulyart.chatgpt.site" },
  { name: "Bebop", area: "Fort Greene", lat: 40.6893, lng: -73.974, side: "right", url: "https://youtu.be/e79kOV_Qgvw?si=R1_J8vlXz46zlJYh" },
  { name: "Bergen House", area: "Boerum Hill", lat: 40.6845, lng: -73.984, side: "left" },
  { name: "Penelope House", area: "Park Slope", lat: 40.679916, lng: -73.977322, side: "right" },
  { name: "Lofi House", area: "Park Slope", lat: 40.672, lng: -73.98, side: "bottom" },
];

// Below this container width the always-on chips collide, so we fall back to
// dot-only markers with a tap-to-open popup. Measured on the map CONTAINER, not
// the viewport.
const NARROW_BREAKPOINT = 500;

function chipHtml(h: House): string {
  const name = h.url
    ? `<span style="text-decoration:underline;text-underline-offset:2px;">${h.name}</span>&nbsp;<span aria-hidden="true">↗</span>`
    : h.name;
  return (
    `<div style="pointer-events:auto;background:var(--color-background);border:1.5px solid ${HOUSE_COLOR};border-radius:12px;padding:4px 12px;box-shadow:0 3px 0 rgba(23,23,23,0.15);white-space:nowrap;text-align:center;">` +
    `<div style="font-family:'JetBrains Mono',monospace;font-weight:500;font-size:12px;letter-spacing:0.04em;color:var(--color-foreground);">${name}</div>` +
    `<div style="font-family:'Fraunces',serif;font-style:italic;font-size:12px;color:${HOUSE_COLOR};">${h.area}</div>` +
    `</div>`
  );
}

function dotHtml(): string {
  return `<div style="pointer-events:auto;flex:none;width:32px;height:32px;border-radius:50%;background:var(--color-background);border:1.5px solid ${HOUSE_COLOR};box-shadow:0 2px 5px rgba(23,23,23,0.25);box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:17px;line-height:1;">&#127968;</div>`;
}

// Wide-layout marker: a dot with the label chip laid out on the house's `side`,
// positioned so the dot centers on the pin point.
function markerHtml(h: House): string {
  const chip = chipHtml(h);
  const dot = dotHtml();
  const horizontal = h.side === "left" || h.side === "right";
  const transforms: Record<Side, string> = {
    left: "translate(calc(-100% + 16px),-16px)",
    right: "translate(-16px,-16px)",
    top: "translate(-50%,calc(-100% + 16px))",
    bottom: "translate(-50%,-16px)",
  };
  // Only the visible chip and dot receive clicks. Gaps between them let the map handle input.
  const style = `pointer-events:none;width:max-content;display:flex;align-items:center;flex-direction:${horizontal ? "row" : "column"};gap:${horizontal ? 6 : 4}px;transform:${transforms[h.side]};`;
  const contents = h.side === "left" || h.side === "top" ? chip + dot : dot + chip;
  return h.url
    ? `<a href="${h.url}" target="_blank" rel="noopener noreferrer" style="${style}text-decoration:none;cursor:pointer;">${contents}</a>`
    : `<div style="${style}cursor:default;">${contents}</div>`;
}

/**
 * "Where We Live" Leaflet map — nine Fractal houses across NYC, ported from the
 * Claude design's `setupHousingMap()`.
 *
 * Lifecycle: the map is created once per effect run on a ref'd div and torn down
 * with `map.remove()` in cleanup, so React StrictMode's mount → unmount → mount
 * cycle never leaves a "Map container is already initialized" instance behind.
 *
 * Responsive: a ResizeObserver watches the container. When it crosses the
 * `NARROW_BREAKPOINT` the markers are rebuilt (always-on chips ⇄ dot-only +
 * tap-to-open popups) and `invalidateSize()` re-measures the map.
 *
 * Motion: Leaflet's zoom/fade/marker animations and the fitBounds animation are
 * gated on `usePrefersReducedMotion()`.
 */
export function HousingMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    // Guard against a double-init that somehow escaped cleanup (Leaflet stamps
    // `_leaflet_id` on an initialized container).
    if ((el as unknown as { _leaflet_id?: number })._leaflet_id) return;

    const map = L.map(el, {
      scrollWheelZoom: false,
      attributionControl: true,
      zoomControl: true,
      zoomAnimation: !reducedMotion,
      fadeAnimation: !reducedMotion,
      markerZoomAnimation: !reducedMotion,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    const bounds = L.latLngBounds(
      HOUSE_LOCATIONS.map((h) => [h.lat, h.lng] as [number, number]),
    );

    const renderMarkers = (narrow: boolean) => {
      markerLayer.clearLayers();
      HOUSE_LOCATIONS.forEach((h) => {
        if (narrow) {
          // Phone width: dot-only markers with tap-to-open popups.
          const marker = L.marker([h.lat, h.lng], {
            title: h.name,
            icon: L.divIcon({ className: "", html: dotHtml(), iconSize: [32, 32], iconAnchor: [16, 16] }),
          });
          const popupChip = h.url
            ? `<a href="${h.url}" target="_blank" rel="noopener noreferrer" style="display:block;text-decoration:none;">${chipHtml(h)}</a>`
            : chipHtml(h);
          marker.bindPopup(popupChip, { closeButton: false, offset: [0, -14] });
          markerLayer.addLayer(marker);
        } else {
          markerLayer.addLayer(
            L.marker([h.lat, h.lng], {
              icon: L.divIcon({ className: "", html: markerHtml(h), iconSize: [0, 0], iconAnchor: [0, 0] }),
              interactive: !!h.url,
              keyboard: false, // Linked chips already expose a focusable anchor.
            }),
          );
        }
      });
      map.fitBounds(bounds, { padding: [60, 60], animate: !reducedMotion });
    };

    let narrow = el.clientWidth > 0 && el.clientWidth < NARROW_BREAKPOINT;
    renderMarkers(narrow);

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      const nextNarrow = el.clientWidth > 0 && el.clientWidth < NARROW_BREAKPOINT;
      if (nextNarrow !== narrow) {
        narrow = nextNarrow;
        renderMarkers(narrow);
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-sm overflow-hidden bg-foreground-faint"
      style={{ height: "clamp(420px, 60vh, 640px)" }}
    />
  );
}
