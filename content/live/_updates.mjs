/**
 * visionsecurity.co.il — the homepage updates strip (fleet live-kit). The newest three show
 * below the fold, after "how it works"; the calm script (and /assets/live.js as a fallback)
 * hides the strip once the newest item is 45 days old, so a quiet month shows nothing rather
 * than old news. A new item is a real content change.
 *
 * Each item: { date: "YYYY-MM-DD" (the day it went live, never in the future), text (≤ 140,
 * no typed phone number, no price, no promise), href (a page of this site), linkLabel (≤ 18),
 * source (the fact it rests on) }. One item per date. scripts/live/check-live-register.mjs
 * enforces it. Never a customer, street, review, count, price or response time.
 *
 * ✅ APPROVED by the owner on 2026-10-12, on the fleet wording sign-off page — approved fingerprint
 *   3dd60aa1ed3e (sha256 of _campaigns.mjs + _updates.mjs as approved). A wording change needs a
 *   new approval; the build refuses a register without its `approved` stamp.
 * ⚠ The newest item is 30/08/2026: from 14/10/2026 the strip hides itself until a newer real
 *   item is added (the owner added none at the 2026-10-12 sign-off; the weekly reminder asks).
 */
export default {
  approved: "2026-10-12 — Robi (owner), fleet wording sign-off page, fingerprint 3dd60aa1ed3e",
  heading: "מה חדש באתר",
  items: [
    {
      date: "2026-08-30",
      text: "חדש באתר: מדריכים שעונים על שאלות שלקוחות באמת שואלים, ועמודי פתרונות לפי סוג הנכס — מבית פרטי ועד מחסן.",
      href: "/guides/",
      linkLabel: "למדריכים",
      source:
        "commit c64a319 (2026-08-30 08:56 +03:00) added /guides/ + 4 guides and /solutions/ + 6 pages; live in the 2026-08-30 09:00 deploy (Israeli services sites/logs/deploys.csv: 111 → 143 files) · app/guides/page.tsx — ״כל מדריך עונה על שאלה אחת שלקוחות באמת שואלים״",
    },
    {
      date: "2026-08-23",
      text: "עמודי השירותים הורחבו: איך כל שירות עובד בפועל, מתי הוא נכון לכם ושאלות נפוצות לכל שירות.",
      href: "/services/",
      linkLabel: "לכל השירותים",
      source:
        "commit f2fef43 (2026-08-23 12:48 +03:00) deepened the six service pages (scope, when-you-need-it, five FAQs each); live in the 2026-08-23 13:30 deploy (deploys.csv) · app/services/[slug]/page.tsx — sections ״איך זה עובד בפועל״ and ״מתי זה נכון לכם״",
    },
  ],
};
