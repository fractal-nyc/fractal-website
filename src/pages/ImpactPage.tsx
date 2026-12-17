import { ArrowDown } from "lucide-react";
import { Link } from "wouter";
import { OutboundLink } from "@/components/content/OutboundLink";
import { MandelbrotIcon } from "@/components/house/MandelbrotIcon";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { campus, catalog, enrollment, housing, projects, snapshotDate, university } from "@/data/impact";
import { LUMA_EVENTS_URL } from "@/data/member-links";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const asOf = new Date(snapshotDate).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
const students = enrollment.bootcamp + enrollment.accelerator - enrollment.both;
const events = campus.periods.reduce((sum, row) => sum + row.events, 0);
const registrations = campus.periods.reduce((sum, row) => sum + row.registrations, 0);
const offerings = catalog.reduce((sum, row) => sum + row.listings, 0);
const maxListings = Math.max(...catalog.map(({ listings }) => listings));

const highlights = [
  {
    label: "Unique students",
    value: students,
    context: "Bootcamp & AI Accelerator",
    href: "#enrollment",
  },
  {
    label: "FractalU students",
    value: `${university.studentsAtLeast.toLocaleString("en-US")}+`,
    context: `First ${university.semesters} terms, may include repeats`,
    href: "#university",
  },
  {
    label: "Classes taught",
    value: `${university.classesTaughtAtLeast}+`,
    context: `At FractalU by ${university.period}`,
    href: "#university",
  },
  {
    label: "Events listed",
    value: events,
    context: `NYC calendar since ${campus.calendarStart}`,
    href: "#events",
  },
];

function Highlights() {
  return (
    <ul className="grid grid-cols-1 divide-y border-y lg:grid-cols-4 lg:divide-x lg:divide-y-0">
      {highlights.map(({ label, value, context, href }) => (
        <li key={label} className="@container min-w-0">
          <a
            href={href}
            className="group grid h-full grid-cols-[minmax(0,1fr)_auto] @min-[17rem]:max-lg:grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1 py-4 hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 lg:content-start lg:gap-y-3 lg:px-3 lg:py-6 @min-[16rem]:lg:px-5"
          >
            <span className="text-label group-hover:underline underline-offset-4">{label}</span>{" "}
            <span className="text-display col-span-2 whitespace-nowrap @min-[17rem]:max-lg:col-auto @min-[17rem]:max-lg:row-span-2 text-[length:min(var(--text-4xl),25cqi)]! md:text-[length:min(var(--text-7xl),23cqi)]!">{value}</span>{" "}
            <span className="text-body text-foreground-muted col-span-2 @min-[17rem]:max-lg:col-span-1">{context}</span>
            <ArrowDown className="col-start-2 row-start-1 @min-[17rem]:max-lg:col-start-3 @min-[17rem]:max-lg:row-[1/span_2]" size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Education() {
  return (
    <div className="grid grid-cols-1 gap-10 py-12 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-8">
        <section id="enrollment" className="scroll-mt-32">
          <h2 className="text-subtitle">Bootcamp &amp; AI Accelerator</h2>
          <dl className="my-4 divide-y text-body">
            {[
              ["Fractal Bootcamp", enrollment.bootcamp],
              ["Fractal AI Accelerator", enrollment.accelerator],
              ["Enrolled in both", enrollment.both],
            ].map(([label, count]) => (
              <div key={label} className="flex items-center justify-between gap-4 py-2">
                <dt>{label}</dt>
                <dd className="text-subtitle tabular-nums">{count}</dd>
              </div>
            ))}
          </dl>
          <p className="text-body text-foreground-muted">
            <strong>{students} people enrolled.</strong> We counted the {enrollment.both} who enrolled in both programs once.
            {" "}{enrollment.note}
          </p>
          <OutboundLink href={enrollment.story} className="mt-2">One student’s income story</OutboundLink>
        </section>

        <section id="university" className="scroll-mt-32 border-t pt-8">
          <h2 className="text-subtitle">Fractal University</h2>
          <p className="text-body mt-4">
            We started with {university.firstClasses} classes in a living room. By {university.period},
            {" "}{university.instructors} instructors had taught {university.classesTaughtAtLeast}+ classes in NYC.
            The first {university.semesters} semesters drew {university.studentsAtLeast.toLocaleString("en-US")}+ students.
            Returning students may appear more than once.
          </p>
          <OutboundLink href={university.source} className="mt-2">How to start a university</OutboundLink>
        </section>
      </div>

      <figure className="@container min-w-0 border-t pt-8 lg:border-0 lg:pt-0" aria-labelledby="catalog-title">
        <figcaption>
          <h2 id="catalog-title" className="text-subtitle">FractalU catalog by semester</h2>
          <p className="text-body mt-3">{offerings} offerings listed over {catalog.length} semesters</p>
        </figcaption>
        <ol className="my-6 grid grid-cols-1 gap-3">
          {catalog.map(({ term, listings }) => (
            <li className="grid grid-cols-[1fr_auto] items-center gap-2 @min-[16rem]:grid-cols-[7rem_1fr_2rem] @min-[16rem]:gap-3" key={term}>
              <span className="text-body">{term}</span>{" "}
              <span aria-hidden="true" className="bg-foreground/5 text-foreground @max-[16rem]:col-span-2 @max-[16rem]:row-start-2">
                <span
                  className="block h-3 bg-foreground text-background"
                  style={{ width: `${(listings / maxListings) * 100}%` }}
                />
              </span>
              <span className="text-label text-right">{listings}</span>
            </li>
          ))}
        </ol>
        <p className="text-body text-foreground-muted">{university.catalogNote}</p>
        <OutboundLink href={university.archive} className="mt-2">Semester archives</OutboundLink>
      </figure>
    </div>
  );
}

function Community() {
  return (
    <div className="grid grid-cols-1 gap-10 border-t py-12 lg:grid-cols-2 lg:gap-16">
      <section className="space-y-4">
        <h2 className="text-subtitle">Campus &amp; co-living</h2>
        <p className="text-body">
          Since {campus.membersSince}, at least <strong>{campus.payingMembersAtLeast} people</strong> have
          paid for a Fractal Campus membership. {campus.membershipNote}
        </p>
        <p className="text-body">
          Our original apartment building was home to <strong>{housing.originalBuildingResidentsAtLeast}+ Fractal residents</strong>.
          Over the years, {housing.spinOffHouses} more{" "}
          <Link href="/co-living" className="underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
            co-living houses
          </Link>{" "}
          grew out of Fractal.
        </p>
      </section>

      <section id="events" className="@container min-w-0 scroll-mt-32">
        <h2 className="text-subtitle">Fractal Campus NYC calendar</h2>
        <table className="text-body my-4 w-full text-right tabular-nums @max-[16rem]:[&_tr]:grid @max-[16rem]:[&_th]:text-left @max-[16rem]:[&_td]:flex @max-[16rem]:[&_td]:justify-between @max-[16rem]:[&_td]:pb-2">
          <caption className="sr-only">Past event listings and recorded registrations by period</caption>
          <thead className="text-label @max-[16rem]:sr-only">
            <tr>
              <th scope="col" className="py-2 text-left font-medium">Period</th>
              <th scope="col" className="px-2 font-medium">Events</th>
              <th scope="col" className="font-medium">Signups</th>
            </tr>
          </thead>
          <tbody>
            {campus.periods.map(({ period, events, registrations }) => (
              <tr key={period} className="border-t">
                <th scope="row" className="py-2 text-left font-normal">{period}</th>
                <td className="@min-[16rem]:px-2">
                  <span aria-hidden="true" className="text-label @min-[16rem]:hidden">Events</span>
                  {events}
                </td>
                <td>
                  <span aria-hidden="true" className="text-label @min-[16rem]:hidden">Signups</span>
                  {registrations.toLocaleString("en-US")}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t font-semibold">
              <th scope="row" className="py-2 text-left font-semibold">Total</th>
              <td className="@min-[16rem]:px-2">
                <span aria-hidden="true" className="text-label @min-[16rem]:hidden">Events</span>
                {events}
              </td>
              <td>
                <span aria-hidden="true" className="text-label @min-[16rem]:hidden">Signups</span>
                {registrations.toLocaleString("en-US")}
              </td>
            </tr>
          </tfoot>
        </table>
        <p className="text-body text-foreground-muted">
          The calendar includes community submissions. Only {campus.listingsWithCounts} of {events} past listings
          had registration counts. People can sign up more than once, and signups don’t confirm attendance.
        </p>
        <OutboundLink href={LUMA_EVENTS_URL} className="mt-2">NYC events calendar</OutboundLink>
      </section>
    </div>
  );
}

export function ImpactPage() {
  useDocumentMeta({ title: "Fractal in numbers | Fractal NYC" });
  return (
    <main className="min-h-screen bg-background text-foreground [--component-focus:var(--color-foreground)]">
      <Navbar />
      <div className="page-gutter mx-auto max-w-7xl pt-[calc(7rem+env(safe-area-inset-top))] pb-16 lg:pt-[calc(10rem+env(safe-area-inset-top))]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:mb-8">
          <h1 className="text-title">Fractal in numbers</h1>
          <p className="text-label text-foreground-muted flex items-center gap-2">
            <MandelbrotIcon size={20} />
            <time dateTime={snapshotDate}>As of {asOf}</time>
          </p>
        </div>
        <Highlights />
        <Education />
        <Community />
        <section className="border-t py-12">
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
            <OutboundLink href={campus.accelerator} variant="inline">Fractal Campus Accelerator</OutboundLink>{" "}
            helped launch about a dozen neighborhood campuses worldwide, including Geneva and Porto.
            Our two sister campuses are in{" "}
            <OutboundLink href={campus.sisterCampuses.boston} variant="inline">Boston</OutboundLink> and{" "}
            <OutboundLink href={campus.sisterCampuses.geneva} variant="inline">Geneva</OutboundLink>.
          </p>
        </section>
        <section className="border-t pt-8">
          <h2 className="text-label">How we count</h2>
          <p className="text-body text-foreground-muted mt-3 max-w-3xl">
            Enrollment and membership figures come from Fractal’s records. Housing figures come from our community
            overview. Program dates vary and people can take part in several programs, so we report each separately.
          </p>
        </section>
      </div>
      <Footer />
    </main>
  );
}
