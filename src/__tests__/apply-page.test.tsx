import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { FractalUContentProvider } from "@/content/FractalUContentProvider";
import { FRACTALU_CATALOG, type FractalUCatalog } from "@/data/fractalu";
import { ApplyExperience, ApplyPage } from "@/pages/ApplyPage";

const COURSE_ID = "mission-driven-money";
const course = FRACTALU_CATALOG.courses.find((item) => item.id === COURSE_ID)!;

function renderAt(path: string) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <WouterRouter hook={hook}>
      <Route path="/apply/:slug" component={ApplyPage} />
    </WouterRouter>,
  );
}

function renderExperience(
  slug: string,
  catalog: FractalUCatalog = FRACTALU_CATALOG,
  redirect = vi.fn(),
) {
  const { hook } = memoryLocation({ path: `/apply/${slug}`, static: true });
  render(
    <WouterRouter hook={hook}>
      <FractalUContentProvider initialCatalog={catalog} env={{}}>
        <ApplyExperience slug={slug} redirect={redirect} />
      </FractalUContentProvider>
    </WouterRouter>,
  );
  return redirect;
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.title = "";
});

describe("Apply page", () => {
  it("renders the class, teacher, and welcome line for a real slug", () => {
    renderAt(`/apply/${COURSE_ID}`);
    expect(screen.getByRole("heading", { name: course.title })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(course.instructor))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(FRACTALU_CATALOG.semester))).toBeInTheDocument();
    expect(screen.getByText(/welcome email from Fractal U/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
    expect(document.title).toContain(course.title);
  });

  it("keeps the form in one column at a 375px viewport", () => {
    Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
    renderAt(`/apply/${COURSE_ID}`);
    const form = screen.getByRole("form", { name: `Apply to ${course.title}` });
    expect(window.innerWidth).toBe(375);
    expect(form).toHaveClass("flex-col", "w-full");
    expect(screen.getByLabelText("Name")).toHaveClass("w-full");
    expect(screen.getByLabelText("Email")).toHaveClass("w-full");
    expect(screen.getByRole("button", { name: "Next" })).toBeVisible();
  });

  it("links an unknown slug back to Education", () => {
    renderAt("/apply/not-a-class");
    expect(screen.getByRole("heading", { name: /isn't open for applications/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Education" })).toHaveAttribute("href", "/education");
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("treats a class without an application URL as unavailable", () => {
    renderExperience(course.id, {
      ...FRACTALU_CATALOG,
      courses: [{ ...course, applicationUrl: "" }],
    });
    expect(screen.getByRole("link", { name: "Back to Education" })).toHaveAttribute("href", "/education");
  });

  it("posts the signup and follows the server redirect", async () => {
    const redirect = vi.fn();
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify({
      ok: true,
      redirectUrl: course.applicationUrl,
    }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const { hook } = memoryLocation({ path: `/apply/${COURSE_ID}`, static: true });
    render(
      <WouterRouter hook={hook}>
        <FractalUContentProvider env={{}}>
          <ApplyExperience slug={COURSE_ID} redirect={redirect} />
        </FractalUContentProvider>
      </WouterRouter>,
    );

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    await waitFor(() => expect(redirect).toHaveBeenCalledWith(course.applicationUrl));
    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
      slug: COURSE_ID,
    });
  });

  it("continues to the teacher's form when the welcome request fails", async () => {
    const redirect = vi.fn();
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("offline");
    }));
    const { hook } = memoryLocation({ path: `/apply/${COURSE_ID}`, static: true });
    render(
      <WouterRouter hook={hook}>
        <FractalUContentProvider env={{}}>
          <ApplyExperience slug={COURSE_ID} redirect={redirect} />
        </FractalUContentProvider>
      </WouterRouter>,
    );
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(redirect).toHaveBeenCalledWith(course.applicationUrl));
  });

  it("shows a validation error and does not leave the page", async () => {
    const redirect = vi.fn();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { hook } = memoryLocation({ path: `/apply/${COURSE_ID}`, static: true });
    render(
      <WouterRouter hook={hook}>
        <FractalUContentProvider env={{}}>
          <ApplyExperience slug={COURSE_ID} redirect={redirect} />
        </FractalUContentProvider>
      </WouterRouter>,
    );
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.submit(screen.getByRole("form", { name: `Apply to ${course.title}` }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter your name.");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});
