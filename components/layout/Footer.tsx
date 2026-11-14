import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Siren } from "lucide-react";
import { SiteImage } from "@ishub/site-kit/components";
import { BRANDS, EMERGENCY_LINE, SITE, TEL_HREF, whatsappUrl } from "@/lib/site";
import { logo, logoAlt } from "@/lib/brand";
import { services } from "@/data/services";
import imagesNote from "@/content/images/notice.json";
import { hasApprovedRenderings } from "@/lib/images";
import { serviceHref } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { EmailOff } from "@/components/ui/EmailOff";

/** The site-wide image note (CLAUDE.md §15), split around its link so the sentence stays one text. */
const noteLinkAt = imagesNote.footer.indexOf(imagesNote.footerLinkLabel);
if (noteLinkAt < 0) throw new Error("notice.json: `footer` must contain `footerLinkLabel`");

const quickLinks = [
  { href: "/services", label: "שירותים" },
  { href: "/solutions", label: "פתרונות לפי סוג נכס" },
  { href: "/construction", label: "ליווי בבנייה" },
  { href: "/service-areas", label: "אזורי שירות" },
  { href: "/pricing", label: "מחירים" },
  { href: "/guides", label: "מדריכים" },
  { href: "/about", label: "אודות" },
  { href: "/gallery", label: "גלריה" },
  { href: "/reviews", label: "המלצות" },
  { href: "/faq", label: "שאלות נפוצות" },
  { href: "/contact", label: "צור קשר" },
];

export function Footer() {
  const year = 2026; // updated per release

  return (
    <footer className="bg-primary text-slate-300">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand + contact */}
          <div>
            {/* The logo on the navy ground (lib/brand.ts). Below the fold on every page, so the
                kit's default loading="lazy" is the right one here. Fluid up to 256 px: at lg the
                column is narrower than that, and width/height keep the box reserved (no CLS). */}
            <SiteImage
              src={logo.onDark.src}
              alt={logoAlt}
              width={logo.onDark.width}
              height={logo.onDark.height}
              className="h-auto w-full max-w-64"
            />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              מערכות אבטחה, מצלמות, אזעקה ותקשורת — עם ליווי אישי מהתכנון ועד ההתקנה.
            </p>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              <li>
                <a
                  href={TEL_HREF}
                  data-cta="footer-call"
                  className="flex items-center gap-2 hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span dir="ltr">{SITE.phone}</span>
                </a>
              </li>
              <li>
                <EmailOff>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="flex items-center gap-2 hover:text-accent"
                  >
                    <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span dir="ltr">{SITE.email}</span>
                  </a>
                </EmailOff>
              </li>
              <li>
                <a
                  href={whatsappUrl()}
                  data-cta="footer-whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  וואטסאפ מהיר
                </a>
              </li>
            </ul>
          </div>

          {/* Quick links */}
          <nav aria-label="קישורים מהירים">
            <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              ניווט מהיר
            </h2>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="שירותים">
            <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              השירותים שלנו
            </h2>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={serviceHref(service)} className="hover:text-accent">
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Coverage + hours */}
          <div>
            <h2 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              אזורי שירות ושעות
            </h2>
            <ul className="mt-4 flex flex-col gap-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{SITE.coverageLine}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {SITE.hours.weekdays}
                  <br />
                  {SITE.hours.friday}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Siren className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{EMERGENCY_LINE}</span>
              </li>
            </ul>
            {/* "We install" only — never "authorized", "dealer" or a superlative (business-facts §D) */}
            <h3 className="mt-6 text-xs font-semibold tracking-wide text-slate-400 uppercase">
              מותגים שאנחנו מתקינים
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {BRANDS.map((brand) => (
                <li
                  key={brand}
                  className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300"
                  dir="ltr"
                >
                  {brand}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {hasApprovedRenderings() && (
          <p data-images-notice="footer" className="mt-12 text-xs leading-relaxed text-slate-400">
            {imagesNote.footer.slice(0, noteLinkAt)}
            <Link href="/gallery/" className="underline underline-offset-2 hover:text-accent">
              {imagesNote.footerLinkLabel}
            </Link>
            {imagesNote.footer.slice(noteLinkAt + imagesNote.footerLinkLabel.length)}
          </p>
        )}

        {/* Bottom bar */}
        <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. כל הזכויות שמורות.
          </p>
          <nav aria-label="קישורים משפטיים" className="flex flex-wrap gap-4">
            <Link href="/legal/privacy" className="hover:text-accent">
              מדיניות פרטיות
            </Link>
            <Link href="/legal/accessibility" className="hover:text-accent">
              הצהרת נגישות
            </Link>
            <Link href="/legal/terms" className="hover:text-accent">
              תקנון
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
