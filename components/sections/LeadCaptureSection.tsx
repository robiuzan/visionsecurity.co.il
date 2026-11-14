import type { ReactNode } from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone, Siren } from "lucide-react";
import { EMERGENCY_LINE, SITE, TEL_HREF, whatsappUrl } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { EmailOff } from "@/components/ui/EmailOff";
import { Reveal } from "@/components/ui/Reveal";
import { LeadForm } from "@/components/forms/LeadForm";

/** `aside` (only /contact/ passes it): images under the contact details at `lg`, after the form on phones. */
export function LeadCaptureSection({ aside }: { aside?: ReactNode } = {}) {
  return (
    <section id="lead-form" className="scroll-mt-24 bg-primary py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          {/* Info */}
          <Reveal className="text-white">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">מוכנים לשקט נפשי אמיתי?</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-300">
              השאירו פרטים או חייגו אלינו ישירות. נשמח להבין מה אתם צריכים ולבנות יחד פתרון מותאם —
              בליווי אישי ובמחיר הוגן.
            </p>

            <ul className="mt-8 flex flex-col gap-5 text-slate-200">
              <li>
                <a
                  href={TEL_HREF}
                  data-cta="contact-call"
                  className="flex items-center gap-3 hover:text-accent"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-accent">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm text-slate-400">חייגו עכשיו</span>
                    <span className="font-heading text-lg font-bold" dir="ltr">
                      {SITE.phone}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl()}
                  data-cta="contact-whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-accent"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-accent">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm text-slate-400">וואטסאפ</span>
                    <span className="font-medium">שלחו לנו הודעה מהירה</span>
                  </span>
                </a>
              </li>
              <li>
                <EmailOff>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="flex items-center gap-3 hover:text-accent"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-accent">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm text-slate-400">אימייל</span>
                      <span className="font-medium" dir="ltr">
                        {SITE.email}
                      </span>
                    </span>
                  </a>
                </EmailOff>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-accent">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm text-slate-400">אזורי שירות</span>
                  <span className="font-medium">{SITE.coverageLine}</span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-accent">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm text-slate-400">שעות פעילות</span>
                  <span className="font-medium">
                    {SITE.hours.weekdays} · {SITE.hours.friday}
                  </span>
                </span>
              </li>
              {/* Under the hours, as in the footer (business-facts §K) — no response time */}
              <li className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-accent">
                  <Siren className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-medium">{EMERGENCY_LINE}</span>
              </li>
            </ul>
          </Reveal>

          {/* Form */}
          <Reveal delay={0.1} className={aside ? "lg:row-span-2" : undefined}>
            <LeadForm />
          </Reveal>
          {aside && <div>{aside}</div>}
        </div>
      </Container>
    </section>
  );
}
