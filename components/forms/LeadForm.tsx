"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { services } from "@/data/services";
import { SITE } from "@/lib/site";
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

const ISRAELI_MOBILE = /^05\d-?\d{7}$/;

type Status = "idle" | "submitting" | "success" | "error";

interface FieldErrors {
  name?: string;
  phone?: string;
}

export function LeadForm({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot — silently drop bots.
    if ((data.get("bot_trap") as string)?.trim()) {
      setStatus("success");
      form.reset();
      return;
    }

    const name = (data.get("name") as string)?.trim() ?? "";
    const phone = (data.get("phone") as string)?.replace(/\s/g, "").trim() ?? "";
    const service = (data.get("service") as string)?.trim() ?? "";
    const message = (data.get("message") as string)?.trim() ?? "";

    const nextErrors: FieldErrors = {};
    if (name.length < 2) nextErrors.name = "נא להזין שם מלא";
    if (!ISRAELI_MOBILE.test(phone))
      nextErrors.phone = "נא להזין מספר נייד תקין (למשל 050-1234567)";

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
          setStatus("success");
          form.reset();
          return;
        }
        setStatus("error");
        setSubmitError("אירעה שגיאה בשליחה. נסו שוב או חייגו אלינו ישירות.");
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
        setStatus("success");
        // GTM conversion hook: fires only on a CONFIRMED send — NOT on the honeypot
        // early-return above (bots) and not on the local-dev simulation.
        trackEvent("lead_submit", { form: "lead" });
        form.reset();
      } else {
        setStatus("error");
        setSubmitError("אירעה שגיאה בשליחה. נסו שוב או חייגו אלינו ישירות.");
      }
    } catch {
      setStatus("error");
      setSubmitError("אירעה שגיאה בשליחה. נסו שוב או חייגו אלינו ישירות.");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 rounded-card bg-white p-8 text-center shadow-sm ring-1 ring-slate-200"
      >
        <CheckCircle2 className="h-12 w-12 text-emerald-500" aria-hidden="true" />
        <h3 className="font-heading text-xl font-bold text-primary">הפנייה נשלחה בהצלחה!</h3>
        <p className="text-sm text-slate-600">
          תודה שפניתם אלינו. נחזור אליכם בהקדם — בדרך כלל תוך זמן קצר בשעות הפעילות.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setSubmitError(null);
          }}
          className="mt-2 text-sm font-semibold text-secondary hover:underline"
        >
          שליחת פנייה נוספת
        </button>
      </div>
    );
  }

  const inputBase =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-start text-sm text-primary placeholder:text-slate-400 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/30";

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
          className={cn(inputBase, errors.name && "border-red-400 focus:ring-red-300")}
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
          טלפון נייד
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
          className={cn(inputBase, errors.phone && "border-red-400 focus:ring-red-300")}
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
        <p
          className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-base font-bold text-primary transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-70"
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

      <p className="text-center text-xs text-slate-500">
        הפרטים שלכם נשמרים אצלנו בלבד ומשמשים ליצירת קשר בנוגע לפנייה.
      </p>
    </form>
  );
}
