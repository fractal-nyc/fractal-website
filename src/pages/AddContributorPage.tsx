import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Link } from "wouter";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SectorHeader } from "@/components/layout/SectorHeader";
import { Button } from "@/components/ui/button";
import { FractalPattern } from "@/components/ui/FractalPattern";
import { SECTIONS } from "@/data/houses";
import {
  CONTRIBUTOR_CONTRIBUTION_MAX,
  CONTRIBUTOR_EMAIL_MAX,
  CONTRIBUTOR_LINKS_MAX,
  CONTRIBUTOR_NAME_MAX,
  CONTRIBUTOR_NOTES_MAX,
  validateContributorInput,
} from "@/people/validate-contributor-submit";

const PEOPLE_DEEP = SECTIONS.people.deep;

const PEOPLE_SURFACE = {
  "--accent": "var(--color-section-people-deep)",
  "--component-focus": "var(--color-foreground)",
} as CSSProperties;

const FIELD_CLASS =
  "text-input mt-2 w-full rounded-md border border-foreground/15 bg-background px-3 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--component-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const BACK_LINK_CLASS =
  "rounded-sm underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--component-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const SEND_ERROR = "We couldn't send that. Try again in a moment.";

const LINKS_LABEL = "Links (X, Twitter, Instagram, personal website etc)";

export function AddContributorPage() {
  const [name, setName] = useState("");
  const [contribution, setContribution] = useState("");
  const [links, setLinks] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = "Add yourself · People";
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = validateContributorInput({ name, contribution, links, email, notes, company });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/contributor-submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, contribution, links, email, notes, company }),
      });
      if (response.ok) {
        setSent(true);
        return;
      }
      const payload = await response.json().catch(() => null) as { error?: string } | null;
      setError(payload?.error ?? (response.status === 400 ? "Check the form, then try again." : SEND_ERROR));
    } catch (requestError) {
      console.error("[contributor-submit] request failed", requestError);
      setError(SEND_ERROR);
    }
    setSubmitting(false);
  };

  return (
    <main
      className="relative min-h-screen bg-section-people text-foreground selection:bg-foreground selection:text-background"
      style={PEOPLE_SURFACE}
      data-add-contributor-page
    >
      <FractalPattern color={PEOPLE_DEEP} />
      <div className="relative z-10">
        <Navbar />
        <div className="relative z-10 flex w-full flex-col items-center justify-start pt-16 pb-16 md:pt-24 md:pb-24">
          <section className="page-gutter w-full">
            <div className="mx-auto w-full max-w-xl">
              <SectorHeader
                letter="P"
                name="People"
                color="var(--color-section-people-deep)"
              />
              {sent ? (
                <div data-contributor-form-state="sent">
                  <h1 className="text-title text-center text-foreground">Thanks — we received it.</h1>
                  <p className="text-body mt-4 text-center text-foreground">
                    Priya will read this before anyone is added to the list.
                  </p>
                  <p className="text-body mt-8 text-center">
                    <Link href="/people" className={BACK_LINK_CLASS}>Back to People</Link>
                  </p>
                </div>
              ) : (
                <div data-contributor-form-state="ready">
                  <h1 className="sr-only">Add yourself</h1>
                  <form
                    className="relative flex w-full flex-col gap-5"
                    aria-label="Add yourself to the contributor list"
                    noValidate
                    onSubmit={onSubmit}
                  >
                    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                      <label htmlFor="contributor-company">Company</label>
                      <input
                        id="contributor-company"
                        name="company"
                        tabIndex={-1}
                        autoComplete="off"
                        value={company}
                        onChange={(event) => setCompany(event.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="contributor-name" className="text-label text-foreground">Name</label>
                      <input
                        id="contributor-name"
                        name="name"
                        required
                        autoComplete="name"
                        maxLength={CONTRIBUTOR_NAME_MAX}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="contributor-contribution" className="text-label text-foreground">
                        How you contributed to Fractal
                      </label>
                      <textarea
                        id="contributor-contribution"
                        name="contribution"
                        required
                        rows={5}
                        maxLength={CONTRIBUTOR_CONTRIBUTION_MAX}
                        value={contribution}
                        onChange={(event) => setContribution(event.target.value)}
                        className={`${FIELD_CLASS} min-h-32`}
                      />
                    </div>
                    <div>
                      <label htmlFor="contributor-links" className="text-label text-foreground">
                        {LINKS_LABEL}
                      </label>
                      <input
                        id="contributor-links"
                        name="links"
                        type="text"
                        autoComplete="url"
                        maxLength={CONTRIBUTOR_LINKS_MAX}
                        value={links}
                        onChange={(event) => setLinks(event.target.value)}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="contributor-email" className="text-label text-foreground">Email</label>
                      <input
                        id="contributor-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={CONTRIBUTOR_EMAIL_MAX}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="contributor-notes" className="text-label text-foreground">Anything else</label>
                      <textarea
                        id="contributor-notes"
                        name="notes"
                        rows={3}
                        maxLength={CONTRIBUTOR_NOTES_MAX}
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        className={`${FIELD_CLASS} min-h-24`}
                      />
                    </div>
                    {error && (
                      <p role="alert" className="text-body text-foreground">{error}</p>
                    )}
                    <div>
                      <Button type="submit" disabled={submitting} aria-busy={submitting}>
                        {submitting ? "Sending…" : "Submit"}
                      </Button>
                    </div>
                  </form>
                  <p className="text-body mt-8 text-center">
                    <Link href="/people" className={BACK_LINK_CLASS}>Back to People</Link>
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
        <Footer />
      </div>
    </main>
  );
}
