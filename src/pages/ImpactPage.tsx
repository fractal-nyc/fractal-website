import { ArrowDown } from "lucide-react";
import { Link } from "wouter";
import { OutboundLink } from "@/components/content/OutboundLink";
import { MandelbrotIcon } from "@/components/house/MandelbrotIcon";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { campus, catalog, enrollment, gatherings, housing, projects, snapshotDate, university } from "@/data/impact";
import { LUMA_EVENTS_URL } from "@/data/member-links";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const update = new Date(snapshotDate);
const updateMonth = update.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const auditDate = update.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
const roundHundreds = (value: number) => Math.round(value / 100) * 100;

const { accelerator, bootcamp } = enrollment;
const acceleratorSeats = accelerator.cohorts.reduce((sum, cohort) => sum + cohort.seats, 0);
const acceleratorStudents = acceleratorSeats - accelerator.repeatSeats;
const bootcampAttendees = bootcamp.rosterCounts.reduce((sum, count) => sum + count, 0);

const lastTerm = catalog[catalog.length - 1].term;
const offerings = catalog.reduce((sum, row) => sum + row.listings, 0);
const initialOfferings = catalog.slice(0, university.semesters).reduce((sum, row) => sum + row.listings, 0);
const enrollmentsPerListing = university.studentsAtLeast / initialOfferings;
const estimatedEnrollments = roundHundreds(enrollmentsPerListing * offerings).toLocaleString("en-US");
const maxListings = Math.max(...catalog.map(({ listings }) => listings));

const { dinners, merlinsPlace, partifulByYear } = gatherings;
const additionalInvites = Object.values(partifulByYear).reduce((sum, count) => sum + count, 0);
const calendarEvents = campus.periods.reduce((sum, row) => sum + row.events, 0);
const registrations = campus.periods.reduce((sum, row) => sum + row.registrations, 0);
const includedListings = calendarEvents - gatherings.excludedAprilListings;
const estimatedEvents = roundHundreds(
  dinners.estimate + merlinsPlace.eventsAtLeast + includedListings + additionalInvites,
).toLocaleString("en-US");

const highlights = [
  {
    label: "AI Accelerator",
    value: acceleratorStudents,
    context: `Students across ${accelerator.cohorts.length} cohorts in ${accelerator.year}`,
    href: "#enrollment",
  },
  {
    label: "FractalU",
    value: estimatedEnrollments,
    estimate: true,
    context: `Course enrollments through ${lastTerm}`,
    href: "#university",
  },
  {
    label: "Catalog listings",
    value: offerings,
    context: `FractalU’s first ${catalog.length} semesters`,
    href: "#catalog",
  },
  {
    label: "Community events",
    value: estimatedEvents,
    estimate: true,
    context: `${dinners.year} to ${campus.through}`,
    href: "#events",
  },
];

function Highlights() {
  return (
    <ul className="grid grid-cols-1 divide-y border-y lg:grid-cols-4 lg:divide-x lg:divide-y-0">
      {highlights.map(({ label, value, estimate, context, href }) => (
        <li key={label} className="@container min-w-0">
          <a
            href={href}
            className="group grid h-full grid-cols-[minmax(0,1fr)_auto] @min-[17rem]:max-lg:grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1 py-4 hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 lg:content-start lg:gap-y-3 lg:px-3 lg:py-6 @min-[16rem]:lg:px-5"
          >
            <span className="text-label group-hover:underline underline-offset-4">{label}</span>{" "}
            <span className="text-display col-span-2 whitespace-nowrap @min-[17rem]:max-lg:col-auto @min-[17rem]:max-lg:row-span-2 text-[length:min(var(--text-4xl),25cqi)]! md:text-[length:min(var(--text-7xl),23cqi)]!">
              {estimate ? (
                <>
                  <span aria-hidden="true">≈{value}</span>
                  <span className="sr-only">About {value}</span>
                </>
              ) : value}
            </span>{" "}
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
          <h2 className="text-subtitle">Fractal AI Accelerator</h2>
          <dl className="my-4 divide-y text-body">
            {accelerator.cohorts.map(({ month, seats }) => (
              <div key={month} className="flex items-center justify-between gap-4 py-2">
                <dt>{month} {accelerator.year} cohort</dt>
                <dd className="text-subtitle tabular-nums">{seats}</dd>
              </div>
            ))}
          </dl>
          <p className="text-body">
            <strong>{acceleratorStudents} students</strong> filled {acceleratorSeats} seats.
            Returning students accounted for {accelerator.repeatSeats} repeat enrollments.
          </p>
          <p className="text-body text-foreground-muted mt-2">
            Our {auditDate} count includes free seats and excludes staff and auditors. It measures enrollment
            regardless of completion.
          </p>
        </section>

        <section className="border-t pt-8">
          <h2 className="text-subtitle">Fractal Bootcamp</h2>
          <p className="text-body mt-4">
            Payment records suggest <strong>about {bootcamp.estimatedEnrollments} enrollments</strong>,
            including deposits from some people who never attended.
            Our {bootcamp.rosterCounts.length} cohort rosters document {bootcampAttendees} attendees from {bootcamp.period}.
            Some may also have joined the Accelerator.
          </p>
          <OutboundLink href={enrollment.story} className="mt-2">One student’s income story</OutboundLink>
        </section>

        <section id="university" className="scroll-mt-32 border-t pt-8">
          <h2 className="text-subtitle">Fractal University</h2>
          <p className="text-body mt-4">
            We estimate <strong>about {estimatedEnrollments} course enrollments</strong> through {lastTerm}.
            Someone taking three classes counts three times.
          </p>
          <p className="text-body text-foreground-muted mt-2">
            By {university.period}, {university.instructors} instructors had taught {university.classesTaughtAtLeast}+ classes
            for {university.studentsAtLeast.toLocaleString("en-US")}+ students in our{" "}
            <OutboundLink href={university.source} variant="inline">first {university.semesters} semesters</OutboundLink>.
          </p>
          <details className="text-body mt-2">
            <summary className="cursor-pointer py-3 underline underline-offset-4 focus-visible:outline-2">
              How we estimate course enrollments
            </summary>
            <p>
              We used {university.studentsAtLeast.toLocaleString("en-US")} students across {initialOfferings} early listings
              as a starting point, or about {enrollmentsPerListing.toFixed(1)} enrollments per listing.
              We applied that rate to all {offerings} listings and rounded to the nearest hundred.
              Class sizes and cancellations can vary by term.
            </p>
          </details>
        </section>
      </div>

      <figure id="catalog" className="@container min-w-0 scroll-mt-32 border-t pt-8 lg:border-0 lg:pt-0" aria-labelledby="catalog-title">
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
      <section id="events" className="scroll-mt-32">
        <h2 className="text-subtitle">Community events</h2>
        <p className="text-body mt-4">
          From {dinners.year} through {campus.through}, we estimate that Fractal’s community organized
          {" "}<strong>about {estimatedEvents} gatherings</strong>.
        </p>
        <dl className="text-body my-4 divide-y">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 py-2">
            <dt><OutboundLink href={dinners.source} variant="inline">Sunday dinners</OutboundLink> in {dinners.year}</dt>
            <dd>About {dinners.estimate}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 py-2">
            <dt>
              <OutboundLink href={merlinsPlace.source} variant="inline">Merlin’s Place events</OutboundLink>
              <span className="block text-foreground-muted">{merlinsPlace.period}</span>
            </dt>
            <dd>{merlinsPlace.eventsAtLeast}+</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 py-2">
            <dt>Campus calendar listings</dt>
            <dd>{includedListings}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 py-2">
            <dt>Additional Partiful invites</dt>
            <dd>About {roundHundreds(additionalInvites)}</dd>
          </div>
        </dl>
        <p className="text-body text-foreground-muted">
          The calendar and Partiful counts cover {gatherings.invitationsSince} through {campus.through}.
        </p>
        <details className="text-body mt-2">
          <summary className="cursor-pointer py-3 underline underline-offset-4 focus-visible:outline-2">
            How we checked for overlap
          </summary>
          <p>
            We left out the {gatherings.excludedAprilListings} calendar listings from {campus.calendarStart} to avoid
            overlap with Merlin’s first year. We reviewed Partiful invitations shared in Fractal’s Discord for
            ties to the community. We used titles, dates, hosts and locations when available to exclude likely
            calendar matches. That left {additionalInvites} invitations that appeared distinct.
          </p>
          <p className="mt-2">
            We rounded the estimate to the nearest hundred. We may have missed private events or
            counted some cancellations and duplicates.
          </p>
        </details>
      </section>

      <section className="@container min-w-0">
        <h2 className="text-subtitle">Fractal Campus NYC on Luma</h2>
        <p className="text-body mt-4">Calendar listings only, {campus.calendarStart} through {campus.through}.</p>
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
                {calendarEvents}
              </td>
              <td>
                <span aria-hidden="true" className="text-label @min-[16rem]:hidden">Signups</span>
                {registrations.toLocaleString("en-US")}
              </td>
            </tr>
          </tfoot>
        </table>
        <p className="text-body text-foreground-muted">
          The calendar includes community submissions. Of {calendarEvents} past listings, {campus.listingsWithSignups} showed
          one or more signups. People can sign up more than once, and signups don’t confirm attendance.
        </p>
        <OutboundLink href={LUMA_EVENTS_URL} className="mt-2">NYC events calendar</OutboundLink>
      </section>

      <section className="space-y-4 border-t pt-8 lg:col-span-2 lg:max-w-3xl">
        <h2 className="text-subtitle">Campus &amp; co-living</h2>
        <p className="text-body">
          From {campus.membersSince} through {campus.through}, at least <strong>{campus.payingMembersAtLeast} people</strong>
          {" "}paid for a Fractal Campus membership. {campus.membershipNote}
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
            <time dateTime={snapshotDate}>{updateMonth} update</time>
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
            We use Fractal’s records for Accelerator enrollment and Campus membership, and our community overview for housing.
            People can take part in several programs, so we report each separately.
          </p>
        </section>
      </div>
      <Footer />
    </main>
  );
}
