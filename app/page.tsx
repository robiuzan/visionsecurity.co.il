import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { faqs } from "@/data/faqs";
import { Hero } from "@/components/sections/Hero";
import { TrustBar } from "@/components/sections/TrustBar";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { SolutionsBand } from "@/components/sections/SolutionsBand";
import { FlagshipSpotlight } from "@/components/sections/FlagshipSpotlight";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Testimonials } from "@/components/sections/Testimonials";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { ServiceAreas } from "@/components/sections/ServiceAreas";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";
import { LiveUpdates } from "@/components/live/Live";
import { Figure } from "@/components/images/Figure";
import { TeamTeaser } from "@/components/images/TeamTeaser";
import { imageFor, leadSlotOf } from "@/lib/images";
import { teamBand } from "@/data/team-band";

export const metadata: Metadata = buildMetadata({
  // keyword-map.md §7: `/` owns «התקנת מצלמות אבטחה». The layout's title template applies to child
  // segments only, never to the root page, so the brand is written here once (keyword-map.md §3).
  title: `התקנת מצלמות אבטחה ומערכות אזעקה במרכז | ${SITE.name}`,
  description:
    "התקנת מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה במרכז, בגוש דן ובשרון — וויז'ן סקיוריטי, מאז 2014, עם שנת אחריות על ההתקנה ועל הציוד. חייגו 055-6601006.",
  path: "/",
});

export default function HomePage() {
  // Page images (CLAUDE.md §15). The team band sits before Flagship and HowItWorks, so two visible
  // bands stand between the two figures and the testimonials (D3; the updates strip is hidden).
  const main = imageFor("/", "main");
  const team = imageFor("/", "team");
  const story = imageFor("/", "story");
  const lead = leadSlotOf("/", ["main", "team", "story"]);

  return (
    <>
      <Hero figure={main && <Figure image={main} priority={lead === "main"} tone="dark" />} />
      <TrustBar />
      <ServicesGrid />
      <SolutionsBand />
      <TeamTeaser
        image={team}
        title={teamBand.title}
        text={teamBand.text}
        eyebrow={teamBand.eyebrow}
        linkLabel={teamBand.linkLabel}
        href={teamBand.href}
        priority={lead === "team"}
      />
      <FlagshipSpotlight
        figure={story && <Figure image={story} priority={lead === "story"} tone="dark" />}
      />
      <HowItWorks />
      {/* The updates strip (fleet live-kit): well below the fold, as mobile-ux §7 Tier 2 requires. */}
      <LiveUpdates />
      <Testimonials />
      <FaqAccordion
        items={faqs}
        subtitle="כל מה שחשוב לדעת לפני שמתחילים. לא מצאתם תשובה? חייגו אלינו."
      />
      <ServiceAreas />
      <LeadCaptureSection />
      {/*
       * No FAQPage node here on purpose. /faq/ renders this same `faqs` array and owns
       * the markup; emitting it on both URLs put all 7 questions into the graph twice
       * (schema-graph.md §4: never emit the same FAQ set on two URLs). The accordion
       * above stays — the visible content is good, only the duplicate node is the problem.
       */}
    </>
  );
}
