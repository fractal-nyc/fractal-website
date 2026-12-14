import { FadeIn } from "@/components/ui/FadeIn";
import { OutboundLink } from "@/components/content/OutboundLink";

export function OriginStory() {
  return (
    <section className="py-10 md:py-16 overflow-hidden">
      <div className="max-w-5xl mx-auto page-gutter">
        <FadeIn>
          <div className="space-y-4">
            <p className="text-body-lead">
              A {"“"}fractal{"”"} {"–"} aka a {"“"}neighborhood campus{"”"} {"–"} is a social template (like a {"“"}church,{"”"} {"“"}college,{"”"} or {"“"}kibbutz{"”"}).
            </p>
            <p className="text-body-lead">
              The focus of a fractal is on integrating all the aspects of a healthy adult life: work, hobbies, family life, partying, and friendship. This isn{"’"}t anything new. In our grandparents{"’"} time it was called civic society. It was extremely common to be a part of voluntary organizations with overlapping membership: trade unions, service clubs, churches, neighborhood associations, and so on. A fractal is just a structure for revitalizing this sort of active community living.
            </p>
            <p className="text-body-lead">
              The first of these was called Fractal NYC. In 2021, our small group of friends decided to live, learn, and build together in NYC. It started as just a single apartment with weekly dinners where people gave 5-minute talks. And has grown into co-living houses across NYC, over a hundred classes taught at our community university, and multiple third spaces.
            </p>
          </div>
        </FadeIn>
      </div>

      {/* Static Story-page diagram. */}
      <FadeIn>
        <div className="max-w-5xl mx-auto page-gutter mt-10 md:mt-16">
          <img
            src="/images/fractal-nyc-diagram.png"
            alt="Fractal NYC neighborhood campus diagram — four pillars around the Fractal Collective: Campus, Visit, Events, and Education (Fractal AI Accelerator and Fractal University)"
            className="block w-full h-auto mx-auto"
            loading="lazy"
            decoding="async"
          />
        </div>
      </FadeIn>

      <div className="max-w-5xl mx-auto page-gutter mt-5 md:mt-8">
        <FadeIn>
          <p className="text-body-lead">
            We help small groups of friends create their own neighborhood campuses. That led to{" "}
            <OutboundLink href="https://fractalgva.ch/" variant="inline">
              Fractal Geneva
            </OutboundLink>
            ,{" "}
            <OutboundLink href="https://fractal.boston/" variant="inline">
              Fractal Boston
            </OutboundLink>
            , and half a dozen other campuses worldwide.
          </p>
          <p className="text-body-lead mt-4">
            Fractal is soil from which new institutions, communities, and ideas emerge. Some remain part of Fractal. Others take on lives of their own, like{" "}
            <OutboundLink href="https://www.maximumnewyork.com/about" variant="inline">
              Maximum New York
            </OutboundLink>
            , which started in a Fractal living room, or{" "}
            <OutboundLink href="https://www.closereadingnyc.com/" variant="inline">
              Close Reading NYC
            </OutboundLink>
            , which grew out of a FractalU class.
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
