"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, MessageCircle, Phone, Send } from "lucide-react";
import { services } from "@/data/services";
import { SITE, TEL_HREF, whatsappUrl } from "@/lib/site";
import { isValidIsraeliPhone } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { trackEvent } from "@ishub/site-kit/analytics";
import {
  TOKEN_WAIT_MS,
  TURNSTILE_SITE_KEY,
  newIdempotencyKey,
  postLead,
  waitForLeadAppStart,
  type LeadAppFields,
} from "@/lib/lead-app";
import { whenTurnstileReady } from "@/lib/turnstile";

// Web3Forms — client-side form delivery for the static site (no backend needed).
// The access key is PUBLIC by design; set it at build time. Delivery inbox
// (info@visionsecurity.co.il) is configured in the Web3Forms dashboard.
// Access key comes from the manifest (SITE.formAccessKey, synced from the hub roster), with a
// NEXT_PUBLIC_WEB3FORMS_KEY env override for local dev. Public by design; delivery inbox is set
// in the Web3Forms dashboard.
const WEB3FORMS_KEY = SITE.formAccessKey ?? process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

// Every submit also posts the lead to the WebSquad lead app (lib/lead-app.ts), in parallel with
// Web3Forms. The visitor sees success — and `lead_submit` fires — when EITHER post succeeds; the
// error block shows only when both fail. The lead-app post is guarded by a Cloudflare Turnstile
// check that loads on the first touch of the form, and carries an idempotency key that stays the
// same while the visitor retries the same submission. After the e-mail confirms, the visitor waits
// only until the lead-app request has started (waitForLeadAppStart, at most TOKEN_WAIT_MS from
// submit); the request is `keepalive`, so it finishes after the navigation.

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

  // ── WebSquad lead app: Turnstile token + idempotency key ──────────────────────────────────
  const turnstileHost = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const checkStarted = useRef(false);
  const token = useRef("");
  const tokenWaiters = useRef<Array<(t: string) => void>>([]);
  /** One key per submission: kept across retries of the same content, new for a changed one. */
  const attempt = useRef<{ key: string; signature: string } | null>(null);

  /** Load Turnstile and render the widget. Once per form, on its first touch. */
  function startCheck() {
    if (checkStarted.current) return;
    checkStarted.current = true;
    whenTurnstileReady(() => {
      const host = turnstileHost.current;
      if (!host || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(host, {
        sitekey: TURNSTILE_SITE_KEY,
        language: "he",
        theme: "light",
        size: "flexible",
        // Managed mode passes silently for most visitors; the box shows only when it must ask.
        appearance: "interaction-only",
        callback: (t: string) => {
          token.current = t;
          tokenWaiters.current.splice(0).forEach((resolve) => resolve(t));
        },
        "expired-callback": () => {
          token.current = "";
        },
        "error-callback": () => {
          token.current = "";
        },
      });
    });
  }

  /** The current token, or "" if none arrives within `ms`. */
  function waitForToken(ms: number): Promise<string> {
    if (token.current) return Promise.resolve(token.current);
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(""), ms);
      tokenWaiters.current.push((t) => {
        clearTimeout(timer);
        resolve(t);
      });
    });
  }

  /** A token works once: drop it and ask Turnstile for a fresh one (for a retry). */
  function resetCheck() {
    token.current = "";
    if (widgetId.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetId.current);
      } catch {
        /* the widget is already gone */
      }
    }
  }

  function removeCheck() {
    if (widgetId.current && window.turnstile) {
      try {
        window.turnstile.remove(widgetId.current);
      } catch {
        /* the widget is already gone */
      }
    }
    widgetId.current = null;
  }

  // Free the widget when the form goes away (the thank-you navigation unmounts it).
  useEffect(() => removeCheck, []);

  /**
   * The second post: wait for a token (≤ TOKEN_WAIT_MS from now), then send. Returns two promises:
   * `started` — `true` once the request has been sent, `false` if it never will be (no token);
   * `saved` — whether the lead app answered 2xx. Neither rejects, and `false` never blocks the lead.
   */
  function sendToLeadApp(
    fields: LeadAppFields,
    key: string,
  ): { started: Promise<boolean>; saved: Promise<boolean> } {
    let markStarted: (didStart: boolean) => void = () => {};
    const started = new Promise<boolean>((resolve) => {
      markStarted = resolve;
    });
    const saved = (async () => {
      startCheck(); // autofill + Enter can submit with no focus event
      const turnstileToken = await waitForToken(TOKEN_WAIT_MS);
      if (!turnstileToken) {
        markStarted(false);
        return false;
      }
      token.current = "";
      try {
        // postLead calls fetch() synchronously, so the request is on its way once it returns.
        const post = postLead(fields, {
          idempotencyKey: key,
          turnstileToken,
          formId: compact ? "lead-form-compact" : "lead-form",
          honeypot: "", // a filled honeypot returns before this point
        });
        markStarted(true);
        return await post;
      } finally {
        resetCheck();
      }
    })();
    return { started, saved };
  }

  /** First focus of a real field: load the bot check (never for the honeypot). */
  function handleInteraction(e: React.SyntheticEvent<HTMLFormElement>) {
    const target = e.target;
    if (!(
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof HTMLTextAreaElement
    ))
      return;
    if (!target.name || target.name === "bot_trap") return;
    startCheck();
  }

  /** The Web3Forms post: the e-mail to the business inbox. Never throws. */
  async function sendToWeb3Forms(fields: Record<string, string>): Promise<boolean> {
    if (!WEB3FORMS_KEY) return false;
    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          from_name: SITE.name,
          ...fields,
        }),
      });
      const result: { success?: boolean } = await response.json();
      return response.ok && Boolean(result.success);
    } catch {
      return false;
    }
  }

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
    const submittedAt = Date.now();

    // No access key configured — simulate ONLY in local dev so the UI still works.
    // Production ships a provisioned key (manifest contact.formAccessKey); a missing key in
    // production is a misconfig, so the e-mail path counts as failed and only the lead-app post
    // can still save the lead — never a fake success.
    if (!WEB3FORMS_KEY && process.env.NODE_ENV !== "production") {
      await new Promise((resolve) => setTimeout(resolve, 800));
      router.push(THANK_YOU_PATH);
      return;
    }

    // One idempotency key per submission: a retry of the same content reuses it, so the lead app
    // never stores it twice; changed content (or a new submission) gets a fresh key.
    const signature = [name, phone, service, message].join("\u0001");
    if (attempt.current?.signature !== signature) {
      attempt.current = { key: newIdempotencyKey(), signature };
    }

    // Both posts start now and run in parallel. The e-mail path is never held up by the lead app.
    // Once it confirms, the visitor stays on "submitting" until the lead-app request has STARTED
    // (`keepalive`: it finishes on its own after the navigation, its response is not awaited),
    // and no longer than TOKEN_WAIT_MS from submit — the Turnstile check can still be pending
    // when the e-mail is already through. No token by then: the e-mail alone counts as success.
    const leadApp = sendToLeadApp(
      { name, phone, message, serviceName: service, cityName: "" },
      attempt.current.key,
    );
    const mailOk = await sendToWeb3Forms({
      subject: `פנייה חדשה מהאתר — ${name}`,
      name,
      phone,
      service: service || "לא צוין",
      message: message || "—",
    });
    if (mailOk) {
      await waitForLeadAppStart(leadApp.started, submittedAt);
    } else if (!(await leadApp.saved)) {
      setStatus("error");
      setSubmitError("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:");
      return;
    }

    // Past this point the lead IS delivered — by e-mail, by the lead app, or both.
    attempt.current = null;
    // GTM conversion hook: fires only on a CONFIRMED send — NOT on the honeypot
    // early-return above (bots) and not on the local-dev simulation. The redirect
    // then gives GTM a thank-you pageview to count as well.
    trackEvent("lead_submit", { form: "lead" });
    router.push(THANK_YOU_PATH);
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
      onFocus={handleInteraction}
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

      {/* Cloudflare Turnstile (managed): renders here on the first touch, visible only if it must ask. */}
      <div ref={turnstileHost} />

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

      {/* No «רק» and no «stays with us»: the lead goes through Web3Forms to the business inbox and to
          the WebSquad lead system (with a Cloudflare Turnstile bot check; 2026-12-15 rollout), and
          the site's GA4 setting may pick up the phone, hashed, for measurement (both on the privacy
          page). The line restates that page's «מטרת השימוש». Its link opens a new tab, because a
          same-tab visit remounts this form empty. min-h-11 is the site's 44px tap-target floor; the
          column gives the link its own centred row, so the sentence keeps its line spacing. */}
      <p className="flex flex-col items-center text-center text-xs text-slate-500">
        הפרטים נשלחים אלינו בדוא״ל דרך Web3Forms ונשמרים במערכת ניהול הפניות שלנו, WebSquad. בטופס
        פועלת בדיקת הגנה מרובוטים של Cloudflare, Turnstile. נשתמש בפרטים כדי לטפל בפנייה שלכם, ולא
        נעביר אותם לצורכי שיווק.{" "}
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
