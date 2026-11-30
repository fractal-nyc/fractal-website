import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  FractalUContentProvider,
  useFractalUContent,
  useFractalUContentStatus,
} from "@/content/FractalUContentProvider";
import { isSafeFractalUUrl } from "@/content/normalize-fractalu";
import { validateApplyInput } from "@/apply/validate-apply-input";
import type { FractalUCourse } from "@/data/fractalu";

const EDUCATION_SURFACE = {
  "--accent": "var(--color-house-education-light)",
} as CSSProperties;

function ApplyShell({ children }: { children: ReactNode }) {
  return (
    <main
      className="btn-on-dark relative min-h-screen bg-house-education-deep text-background selection:bg-foreground selection:text-background"
      style={EDUCATION_SURFACE}
      data-apply-page
    >
      <Navbar />
      <div className="page-gutter mx-auto w-full max-w-xl pb-16 pt-24 md:pt-32">
        {children}
      </div>
      <Footer />
    </main>
  );
}

function MissingClass() {
  return (
    <ApplyShell>
      <div data-apply-state="missing">
        <h1 className="text-title text-background">This class isn't open for applications.</h1>
        <p className="text-body mt-4 text-background/80">
          That link doesn't match a Fractal U class with an application form.
        </p>
        <p className="text-body mt-6">
          <Link href="/education" className="text-background underline decoration-background/40 underline-offset-4">
            Back to Education
          </Link>
        </p>
      </div>
    </ApplyShell>
  );
}

function ApplyForm({
  course,
  semester,
  redirect,
}: {
  course: FractalUCourse;
  semester: string;
  redirect: (url: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const teacher = course.instructor;

  useEffect(() => {
    document.title = `Apply · ${course.title} · Fractal U`;
  }, [course.title]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = validateApplyInput({ name, email, slug: course.id, company });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/fractalu-apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, slug: course.id, company }),
      });
      if (response.status === 400) {
        const payload = await response.json().catch(() => null) as { error?: string } | null;
        setError(payload?.error ?? "Check your name and email, then try again.");
        setSubmitting(false);
        return;
      }
      if (response.ok) {
        const payload = await response.json().catch(() => null) as { redirectUrl?: string } | null;
        if (payload?.redirectUrl && isSafeFractalUUrl(payload.redirectUrl)) {
          redirect(payload.redirectUrl);
          return;
        }
      }
    } catch (requestError) {
      console.error("[fractalu-apply] request failed", requestError);
    }
    redirect(course.applicationUrl);
  };

  return (
    <ApplyShell>
      <div data-apply-state="ready">
        <p className="text-label text-background/70">Fractal U</p>
        <h1 className="text-title mt-3 text-background">{course.title}</h1>
        <p className="text-body mt-3 text-background/80">
          {[teacher, semester].filter(Boolean).join(" · ")}
        </p>
        <form
          className="relative mt-8 flex w-full flex-col gap-5"
          aria-label={`Apply to ${course.title}`}
          onSubmit={onSubmit}
        >
          <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="apply-company">Company</label>
            <input
              id="apply-company"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="apply-name" className="text-label text-background">Name</label>
            <input
              id="apply-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="text-input mt-2 w-full rounded-md border border-foreground/15 bg-background px-3 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-house-education-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </div>
          <div>
            <label htmlFor="apply-email" className="text-label text-background">Email</label>
            <input
              id="apply-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="text-input mt-2 w-full rounded-md border border-foreground/15 bg-background px-3 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-house-education-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </div>
          <p className="text-body text-background/80">
            By continuing, you'll get a welcome email from Fractal U.
          </p>
          {error && (
            <p role="alert" className="text-body text-background">{error}</p>
          )}
          <div>
            <Button type="submit" disabled={submitting} aria-busy={submitting}>
              Next
            </Button>
          </div>
        </form>
      </div>
    </ApplyShell>
  );
}

export function ApplyExperience({
  slug,
  redirect = (url: string) => window.location.assign(url),
}: {
  slug: string;
  redirect?: (url: string) => void;
}) {
  const catalog = useFractalUContent();
  const status = useFractalUContentStatus();
  const course = catalog.courses.find((item) => item.id === slug);
  const open = course && isSafeFractalUUrl(course.applicationUrl) ? course : undefined;

  useEffect(() => {
    if (!open) document.title = "Apply · Fractal U";
  }, [open]);

  if (!open && status === "loading") {
    return (
      <ApplyShell>
        <p className="text-body text-background" data-apply-state="loading">Loading this class…</p>
      </ApplyShell>
    );
  }
  if (!open) return <MissingClass />;
  return <ApplyForm course={open} semester={catalog.semester} redirect={redirect} />;
}

export function ApplyPage() {
  const params = useParams<{ slug: string }>();
  return (
    <FractalUContentProvider>
      <ApplyExperience slug={params.slug ?? ""} />
    </FractalUContentProvider>
  );
}
