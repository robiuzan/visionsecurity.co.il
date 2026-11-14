import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { SITE, trustFactText } from "@/lib/site";
import type { Guide } from "@/lib/types";
import { faqs } from "@/data/faqs";
import { getGuideBySlug } from "@/data/guides";
import { Container } from "@/components/ui/Container";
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
  description: `התקנת מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה במרכז, בגוש דן ובשרון — ${SITE.name}, מאז ${SITE.founded}, עם ${trustFactText("warranty")}. חייגו ${SITE.phone}.`,
  path: "/",
});

/** The guides linked under the homepage FAQ — titles come from data/guides.ts, never retyped. */
const faqGuides = [
  "how-many-security-cameras-for-a-home",
  "what-affects-security-camera-cost",
  "how-a-security-camera-system-works",
]
  .map((slug) => getGuideBySlug(slug))
  .filter((guide): guide is Guide => guide !== undefined);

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
      {/* One white band: the accordion, then its way on to /faq/ and three guides. Links only —
          no image, no claim (/ carries no person, CLAUDE.md §15 D19). */}
      <div className="bg-white py-16 sm:py-20 lg:py-24">
        <FaqAccordion
          items={faqs}
          subtitle="כל מה שחשוב לדעת לפני שמתחילים. לא מצאתם תשובה? חייגו אלינו."
          withBackground={false}
        />
        <Container className="max-w-3xl">
          {/* The «לכל אזורי השירות» link style of the ServiceAreas band below */}
          <div className="mt-6 text-center">
            <Link
              href="/faq/"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary hover:underline"
            >
              לכל השאלות הנפוצות
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {/* The «מדריכים נוספים» list style of the guide pages */}
          <div className="mt-8 border-t border-slate-200 pt-8">
            <h3 className="font-heading text-lg font-bold text-primary">מדריכים שיעזרו להחליט</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {faqGuides.map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={`/guides/${guide.slug}/`}
                    className="inline-flex min-h-11 items-center gap-2 font-medium text-secondary hover:underline"
                  >
                    {guide.title}
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/guides/"
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary hover:underline"
            >
              לכל המדריכים
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </div>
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
