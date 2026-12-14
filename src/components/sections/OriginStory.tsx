import { FadeIn } from "@/components/ui/FadeIn";
import { OutboundLink } from "@/components/content/OutboundLink";

export function OriginStory() {
  return (
    <section className="py-10 md:py-16 overflow-hidden">
      <div className="max-w-5xl mx-auto page-gutter">
        <FadeIn>
          <div className="space-y-4">
            <p className="text-body-lead">
              A fractal{"—"}a neighborhood campus{"—"}is a social template, like a church, college, or kibbutz.
            </p>
            <p className="text-body-lead">
              It integrates every part of a healthy adult life: work, hobbies, family, partying, and friendship. None of this is new. In our grandparents{"’"} time, it was civic society{"—"}overlapping voluntary groups like unions, service clubs, churches, and neighborhood associations. A fractal is a modern structure for bringing that active community life back.
            </p>
            <p className="text-body-lead">
              Fractal NYC was the first. In 2021, a small group of friends decided to live, learn, and build together here. What started as weekly dinners with 5-minute talks in a single apartment has grown into co-living houses across the city, multiple third spaces, and over 100 classes taught at FractalU, our community university.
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
            Today, we also help other friend groups launch their own campuses{"—"}including{" "}
            <OutboundLink href="https://fractalgva.ch/" variant="inline">
              Fractal Geneva
            </OutboundLink>
            ,{" "}
            <OutboundLink href="https://fractal.boston/" variant="inline">
              Fractal Boston
            </OutboundLink>
            , and half a dozen more worldwide.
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
