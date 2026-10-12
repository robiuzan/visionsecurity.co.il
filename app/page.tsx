import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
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

export const metadata: Metadata = buildMetadata({
  title: "אבטחה שמתוכננת נכון — מהיסודות",
  description:
    "וויז'ן סקיוריטי — מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה עם ליווי אישי מהתכנון ועד ההתקנה. מומחים במתח נמוך, מחיר הוגן ושקט נפשי מלא. חייגו 055-6601006.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <ServicesGrid />
      <SolutionsBand />
      <FlagshipSpotlight />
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
