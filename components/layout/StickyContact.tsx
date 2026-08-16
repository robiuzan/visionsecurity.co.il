import { MessageCircle, Phone } from "lucide-react";
import { SITE, TEL_HREF, whatsappUrl } from "@/lib/site";

/** Mobile-only floating action bar: click-to-call + WhatsApp (BUILD prompt Part 2.1). */
export function StickyContact() {
  return (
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
  );
}
