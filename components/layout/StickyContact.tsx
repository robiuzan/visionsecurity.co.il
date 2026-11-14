import { MessageCircle, Phone } from "lucide-react";
import { SITE, TEL_HREF, whatsappUrl } from "@/lib/site";

/**
 * Persistent contact chrome.
 *
 * Mobile (< lg): a two-up bar pinned to the bottom — click-to-call + WhatsApp, sitting in
 * the natural thumb zone. Call is FIRST in DOM order so it renders on the right under
 * `dir="rtl"`, where the reading entry point and the easy-tap arc coincide. Do not reorder
 * it, and do not add `flex-row-reverse` to "fix" it.
 *
 * Desktop (>= lg): the bar is hidden, and until 2026-08-30 that left desktop with **no
 * persistent WhatsApp affordance at all** — the only ones were in the footer and the lead
 * section, both requiring a scroll. The floating button below closes that hole without
 * competing with the navbar's phone CTA, which stays the primary desktop action.
 *
 * `<main>` carries `pb-16 lg:pb-0` to reserve the mobile bar's height. Change the bar's
 * height and that padding must change with it, or the last element on every page is covered.
 */
export function StickyContact() {
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-px border-t border-slate-200 bg-slate-200 shadow-[0_-4px_16px_rgba(10,37,64,0.12)] lg:hidden">
        <a
          href={TEL_HREF}
          data-cta="sticky-call"
          className="flex items-center justify-center gap-2 bg-primary py-3.5 text-sm font-bold text-white"
          aria-label={`חייגו אלינו ${SITE.phone}`}
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
          חייגו אלינו
        </a>
        <a
          href={whatsappUrl()}
          data-cta="sticky-whatsapp"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-accent py-3.5 text-sm font-bold text-primary"
          aria-label="וואטסאפ מהיר"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          וואטסאפ מהיר
        </a>
      </div>

      {/*
       * Desktop-only WhatsApp. `end-6` puts it in the bottom-LEFT under dir="rtl",
       * clear of the centred content column and of the reading entry point on the right.
       * 56px square — comfortably over the 44px target minimum.
       */}
      <a
        href={whatsappUrl()}
        data-cta="desktop-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed end-6 bottom-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-accent text-primary shadow-lg ring-1 ring-primary/10 transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-hidden lg:flex"
        aria-label="שלחו לנו הודעה בוואטסאפ"
      >
        <MessageCircle className="h-7 w-7" aria-hidden="true" />
      </a>
    </>
  );
}
