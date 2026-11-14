"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, MessageCircle, Phone, Send } from "lucide-react";
import { services } from "@/data/services";
import { SITE, TEL_HREF, whatsappUrl } from "@/lib/site";
import { isValidIsraeliPhone } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { trackEvent } from "@ishub/site-kit/analytics";

// Web3Forms — client-side form delivery for the static site (no backend needed).
// The access key is PUBLIC by design; set it at build time. Delivery inbox
// (info@visionsecurity.co.il) is configured in the Web3Forms dashboard.
// Access key comes from the manifest (SITE.formAccessKey, synced from the hub roster), with a
// NEXT_PUBLIC_WEB3FORMS_KEY env override for local dev. Public by design; delivery inbox is set
// in the Web3Forms dashboard.
const WEB3FORMS_KEY = SITE.formAccessKey ?? process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

type Status = "idle" | "submitting" | "error";

/** Post-submit destination — a real pageview GTM can count as a conversion. */
const THANK_YOU_PATH = "/contact/thank-you/";

interface FieldErrors {
  name?: string;
  phone?: string;
}

export function LeadForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot — silently drop bots. Same redirect as a real send so the two
    // are indistinguishable from the client; no conversion event fires.
    if ((data.get("bot_trap") as string)?.trim()) {
      router.push(THANK_YOU_PATH);
      return;
    }

    const name = (data.get("name") as string)?.trim() ?? "";
    const phone = (data.get("phone") as string)?.trim() ?? "";
    const service = (data.get("service") as string)?.trim() ?? "";
    const message = (data.get("message") as string)?.trim() ?? "";

    const nextErrors: FieldErrors = {};
    if (name.length < 2) nextErrors.name = "נא להזין שם מלא";
    if (!isValidIsraeliPhone(phone))
      nextErrors.phone = "נא להזין מספר טלפון ישראלי תקין — נייד או קווי (למשל 050-1234567)";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      if (!WEB3FORMS_KEY) {
        // No access key configured — simulate ONLY in local dev so the UI still works.
        // Production ships a provisioned key (manifest contact.formAccessKey); a missing key in
        // production is a misconfig, so surface an error instead of a fake success.
        if (process.env.NODE_ENV !== "production") {
          await new Promise((resolve) => setTimeout(resolve, 800));
          router.push(THANK_YOU_PATH);
          return;
        }
        setStatus("error");
        setSubmitError("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:");
        return;
      }

      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `פנייה חדשה מהאתר — ${name}`,
          from_name: SITE.name,
          name,
          phone,
          service: service || "לא צוין",
          message: message || "—",
        }),
      });

      const result: { success?: boolean } = await response.json();
      if (response.ok && result.success) {
        // GTM conversion hook: fires only on a CONFIRMED send — NOT on the honeypot
        // early-return above (bots) and not on the local-dev simulation. The redirect
        // then gives GTM a thank-you pageview to count as well.
        trackEvent("lead_submit", { form: "lead" });
        router.push(THANK_YOU_PATH);
      } else {
        setStatus("error");
        setSubmitError("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:");
      }
    } catch {
      setStatus("error");
      setSubmitError("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:");
    }
  }

  // Placeholder slate-500 on white is 4.77:1 (slate-400 was 2.63:1, under WCAG 1.4.3's 4.5:1).
  // The border is the only thing that shows where a white field sits on the white card, so it is
  // held to WCAG 1.4.11 (3:1): slate-500 gives 4.77:1 (slate-300 was 1.48:1, slate-400 2.63:1).
  // Focus has to differ from that border by more than its hue: the secondary border plus a SOLID
  // 2px secondary ring (4.85:1 on white) is a 3px blue edge. A 30% ring was 1.52:1 and read as no
  // change. An invalid field (`inputError`) is red-600, the error text's colour (4.77:1), and 2px
  // thick (border + ring-1). While it is focused, the focus border and ring take over.
  const inputBase =
    "w-full rounded-lg border border-slate-500 bg-white px-4 py-3 text-start text-sm text-primary placeholder:text-slate-500 focus:border-secondary focus:outline-hidden focus:ring-2 focus:ring-secondary";
  const inputError = "border-red-600 ring-1 ring-red-600";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="טופס יצירת קשר וקבלת הצעת מחיר"
      className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
    >
      {!compact && (
        <div className="text-center">
          <h3 className="font-heading text-2xl font-bold text-primary">קבלו הצעת מחיר</h3>
          <p className="mt-1 text-sm text-slate-600">
            השאירו פרטים ונחזור אליכם עם פתרון מותאם — בלי התחייבות.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="lead-name" className="text-sm font-medium text-primary">
          שם מלא
        </label>
        <input
          id="lead-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "lead-name-error" : undefined}
          className={cn(inputBase, errors.name && inputError)}
          placeholder="ישראל ישראלי"
        />
        {errors.name && (
          <p id="lead-name-error" className="text-xs text-red-600" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="lead-phone" className="text-sm font-medium text-primary">
          טלפון (נייד או קווי)
        </label>
        <input
          id="lead-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          required
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "lead-phone-error" : undefined}
          className={cn(inputBase, errors.phone && inputError)}
          placeholder="050-1234567"
        />
        {errors.phone && (
          <p id="lead-phone-error" className="text-xs text-red-600" role="alert">
            {errors.phone}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="lead-service" className="text-sm font-medium text-primary">
          סוג השירות
        </label>
        <select id="lead-service" name="service" defaultValue="" className={inputBase}>
          <option value="" disabled>
            בחרו שירות
          </option>
          {services.map((service) => (
            <option key={service.slug} value={service.title}>
              {service.title}
            </option>
          ))}
          <option value="אחר">אחר / לא בטוח/ה</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="lead-message" className="text-sm font-medium text-primary">
          הודעה (אופציונלי)
        </label>
        <textarea
          id="lead-message"
          name="message"
          rows={compact ? 2 : 4}
          className={cn(inputBase, "resize-y")}
          placeholder="ספרו לנו בקצרה מה אתם צריכים..."
        />
      </div>

      {/* Honeypot — visually hidden from humans, tempting for bots. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="bot_trap">אל תמלאו שדה זה</label>
        <input id="bot_trap" name="bot_trap" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {submitError && (
        <div className="rounded-lg bg-red-50 px-4 py-3" role="alert">
          <p className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            {submitError}
          </p>
          {/* Escape hatches at the moment of peak intent — never dead-end a failed send. */}
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={TEL_HREF}
              data-cta="form-error-call"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              חייגו <span dir="ltr">{SITE.phone}</span>
            </a>
            <a
              href={whatsappUrl("שלום, ניסיתי להשאיר פרטים באתר ואשמח שתחזרו אליי")}
              data-cta="form-error-whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-primary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              וואטסאפ מהיר
            </a>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-base font-bold text-primary transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:opacity-70"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            שולח...
          </>
        ) : (
          <>
            <Send className="h-5 w-5" aria-hidden="true" />
            שליחה וקבלת הצעת מחיר
          </>
        )}
      </button>

      {/* No «רק» and no «stays with us»: the lead goes through Web3Forms to the business inbox, and
          the site's GA4 setting may pick up the phone, hashed, for measurement (both on the privacy
          page). The line restates that page's «מטרת השימוש». Its link opens a new tab, because a
          same-tab visit remounts this form empty. min-h-11 is the site's 44px tap-target floor; the
          column gives the link its own centred row, so the sentence keeps its line spacing. */}
      <p className="flex flex-col items-center text-center text-xs text-slate-500">
        נשתמש בפרטים כדי לטפל בפנייה שלכם, ולא נעביר אותם לצורכי שיווק.{" "}
        <Link
          href="/legal/privacy/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-secondary"
        >
          מדיניות הפרטיות
          <span className="sr-only"> (נפתח בלשונית חדשה)</span>
        </Link>
      </p>
    </form>
  );
}
