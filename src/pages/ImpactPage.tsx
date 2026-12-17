import { Link } from "wouter";
import { OutboundLink } from "@/components/content/OutboundLink";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { impactFigures, projects, sisterCampuses, studentStory } from "@/data/impact";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

export function ImpactPage() {
  useDocumentMeta({ title: "Fractal in numbers | Fractal NYC" });

  return (
    <main className="min-h-screen bg-background text-foreground [--component-focus:var(--color-foreground)]">
      <Navbar />
      <div className="@container page-gutter mx-auto max-w-7xl pt-[calc(7rem+env(safe-area-inset-top))] pb-16 lg:pt-[calc(10rem+env(safe-area-inset-top))]">
        <h1 className="text-title mb-6 lg:mb-8">Fractal in numbers</h1>

        <dl className="grid auto-rows-fr grid-cols-1 gap-px border-y bg-foreground-faint text-foreground @min-[17rem]:grid-cols-2 @min-[48rem]:lg:grid-cols-3">
          {impactFigures.map(({ label, value }) => (
            <div
              key={label}
              className="@container flex min-w-0 flex-col justify-end gap-2 bg-background px-1 py-5 text-center text-foreground lg:gap-3 lg:py-6"
            >
              <dt className="text-label text-balance text-foreground-muted">{label}</dt>
              <dd className="text-display whitespace-nowrap text-[length:min(var(--text-4xl),22cqi)]! md:text-[length:min(var(--text-7xl),22cqi)]!">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="text-body-lead mt-3 mb-8 text-center">
          <OutboundLink href={studentStory} variant="outbound">One student’s income story</OutboundLink>
        </p>

        <section className="border-t pt-10">
          <h2 className="text-title text-balance">What grew out of Fractal</h2>
          <p className="text-body-lead mt-4">Three independent projects with roots in our community.</p>
          <ul className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-10">
            {projects.map(({ name, story, source }) => (
              <li key={name}>
                <OutboundLink href={source}>{name}</OutboundLink>
                <p className="text-body mt-1">{story}</p>
              </li>
            ))}
          </ul>
          <p className="text-body mt-8 max-w-3xl">
            In 2025, the{" "}
            <Link
              href="/cap"
              className="underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Fractal Campus Accelerator
            </Link>{" "}
            helped launch about a dozen neighborhood campuses worldwide, including Geneva and Porto.
            Our two sister campuses are in{" "}
            <OutboundLink href={sisterCampuses.boston} variant="inline">Boston</OutboundLink> and{" "}
            <OutboundLink href={sisterCampuses.geneva} variant="inline">Geneva</OutboundLink>.
          </p>
        </section>
      </div>
      <Footer />
    </main>
  );
}
