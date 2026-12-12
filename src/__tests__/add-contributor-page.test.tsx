import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { AddContributorPage } from "@/pages/AddContributorPage";

function renderForm() {
  const { hook } = memoryLocation({ path: "/people/add", static: true });
  return render(
    <WouterRouter hook={hook}>
      <AddContributorPage />
    </WouterRouter>,
  );
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.title = "";
});

describe("Add contributor page", () => {
  it("renders the People form with accessible fields and an off-screen honeypot", () => {
    renderForm();
    const heading = screen.getByRole("heading", { level: 1, name: "Add yourself" });
    expect(heading).toHaveClass("sr-only");
    expect(document.querySelector(".text-title")).toBeNull();
    expect(screen.queryByText(/Tell us how you contributed/)).toBeNull();
    expect(screen.queryByText(/How you want to be listed/)).toBeNull();
    expect(document.querySelector("[data-sector-name]")?.textContent).toBe("People");
    expect(screen.getByRole("main")).toHaveClass("bg-section-people", "text-foreground");
    expect(screen.getByLabelText("Name")).toBeRequired();
    expect(screen.getByLabelText("Contribution to Fractal")).toBeRequired();
    const links = screen.getByLabelText("Links (X, Twitter, Instagram, personal website etc)");
    expect(links).not.toBeRequired();
    const contact = screen.getByLabelText("How can we contact you?");
    expect(contact).not.toBeRequired();
    expect(contact).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("Anything else")).not.toBeRequired();
    expect(screen.getByRole("link", { name: "Back to People" })).toHaveAttribute("href", "/people");
    expect(document.title).toBe("Add yourself · People");

    const honeypot = document.querySelector<HTMLInputElement>('input[name="company"]');
    expect(honeypot?.tabIndex).toBe(-1);
    expect(honeypot?.closest("[aria-hidden='true']")).toHaveClass("absolute", "-left-[9999px]");
  });

  it("keeps the form in one column at a 375px viewport", () => {
    Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
    renderForm();
    const form = screen.getByRole("form", { name: "Add yourself to the contributor list" });
    expect(window.innerWidth).toBe(375);
    expect(form).toHaveClass("flex-col", "w-full");
    expect(screen.getByLabelText("Name")).toHaveClass("w-full");
    expect(screen.getByLabelText("Contribution to Fractal")).toHaveClass("w-full");
    expect(screen.getByRole("button", { name: "Submit" })).toBeVisible();
  });

  it("explains what is missing and does not submit an empty form", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderForm();
    const form = screen.getByRole("form", { name: "Add yourself to the contributor list" });
    fireEvent.submit(form);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter the name you want listed.");

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
    fireEvent.submit(form);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Tell us how you contributed.");
  });

  it("posts the submission and confirms with a link back to People", async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    renderForm();

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: " Ada Lovelace " } });
    fireEvent.change(screen.getByLabelText("Contribution to Fractal"), {
      target: { value: "Taught a FractalU class." },
    });
    fireEvent.change(screen.getByLabelText("Links (X, Twitter, Instagram, personal website etc)"), {
      target: { value: "https://ada.example" },
    });
    fireEvent.change(screen.getByLabelText("How can we contact you?"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Anything else"), { target: { value: "Syllabus attached in spirit." } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Thanks for building Fractal 🚀" })).toBeInTheDocument();
    });
    expect(screen.queryByText(/Priya/)).toBeNull();
    expect(screen.getByRole("link", { name: "Back to People" })).toHaveAttribute("href", "/people");
    expect(document.querySelector("[data-contributor-form-state='sent']")).toBeTruthy();

    const init = fetchMock.mock.calls[0][1];
    expect(fetchMock.mock.calls[0][0]).toBe("/api/contributor-submit");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      name: " Ada Lovelace ",
      contribution: "Taught a FractalU class.",
      links: "https://ada.example",
      contact: "ada@example.com",
      notes: "Syllabus attached in spirit.",
      company: "",
    });
  });

  it("shows the server error when Discord delivery fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({
      ok: false,
      error: "We couldn't send that. Try again in a moment.",
    }, 502)));
    renderForm();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
    fireEvent.change(screen.getByLabelText("Contribution to Fractal"), {
      target: { value: "Taught a class." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't send that. Try again in a moment.",
    );
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
  });
});
