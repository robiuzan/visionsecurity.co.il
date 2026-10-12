/**
 * visionsecurity.co.il — the announcement bar's lines and when each one shows, plus the one
 * seasonal card. Fleet live-kit register (3locksmiths.co.il/fleet/live-kit; the pilot's
 * content/enriched/_campaigns.mjs explains every field). Checked by
 * scripts/live/check-live-register.mjs before every build.
 *
 * ✅ APPROVED by the owner on 2026-10-12, on the fleet wording sign-off page — approved fingerprint
 *   3dd60aa1ed3e (sha256 of _campaigns.mjs + _updates.mjs as approved). A wording change needs a
 *   new approval; the build refuses a register without its `approved` stamp.
 *
 * THE RULES (fleet-wide, and this site's own)
 *   - A tip is something this site already says: `source` names the file and quotes the sentence
 *     (״…״), and the gate checks the sentence is still there and is on the page the tip links to.
 *     A quote may not contain ״ itself — elide such a word with … (the gate splits on ״).
 *   - Nothing that is 🔶 in docs/business-facts.md: no hours, availability, emergency, speed,
 *     warranty, price, free survey, instalments, coverage, credentials, brands, counts, reviews.
 *     live.config.mjs holds this site's stems; the fleet list adds its own.
 *   - The business keeps hours and is closed on Shabbat, so no line says "call now": the bar
 *     points to WhatsApp, which waits for the morning.
 *   - Security has a weak season, so the lines are few: the winter power cuts, and the trips
 *     abroad (Pesach, the summer, the Tishrei holidays) when a home stands empty.
 *   - One row: a seasonal line ≤ 46 characters as read (with its link label); evergreen ≤ 70.
 *   - Never type a phone number: {phone}, {whatsapp:<word>}.
 *   - Quiet days silence every line; Shabbat and chag silence the seasonal ones (the fleet
 *     calendar, content/live/_calendar.json — synced from the pilot, never edited here).
 *   - from/until carry Israel's offset for that date: +03:00 until 25/10/2026, +02:00 from then
 *     until 26/03/2027, +03:00 again until 31/10/2027.
 */
export default {
  approved: "2026-10-12 — Robi (owner), fleet wording sign-off page, fingerprint 3dd60aa1ed3e",
  ui: { close: "סגירה" },

  // From 1024px whenever nothing seasonal shows, and the JavaScript-off state. Planning before
  // installing is this site's whole pitch; a WhatsApp message is honest at any hour.
  evergreen: {
    topbar: { text: "מתכננים מצלמות או אזעקה? שלחו לנו {whatsapp:הודעה בוואטסאפ}" },
    source:
      "components/sections/Hero.tsx — ״אבטחה שמתוכננת נכון״ · components/layout/StickyContact.tsx — ״שלחו לנו הודעה בוואטסאפ״",
  },

  // The fleet's pre-written wartime line (wording confirmed for 3locksmiths 2026-10-04), shown
  // only while the status switch says `reduced`, on every page. Confirmed for THIS business by
  // the owner on 2026-10-12 (fleet wording sign-off page): Vision Security keeps working under Home
  // Front Command restrictions.
  reduced: {
    topbar: { text: "פועלים בכפוף להנחיות פיקוד העורף" },
    source:
      "fleet wartime line, wording confirmed by the owner for 3locksmiths on 2026-10-04 (3locksmiths.co.il docs/business-facts.md §D.12) · fleet rollout decision 2026-10-11 · confirmed for visionsecurity.co.il by the owner 2026-10-12 (fleet wording sign-off page)",
  },

  windows: [
    // Before the first rains: an outdoor camera has to take the weather.
    {
      id: "before-rain-2026",
      variant: "before-rain",
      kind: "seasonal",
      from: "2026-10-13T00:00:00+03:00",
      until: "2026-11-01T00:00:00+02:00",
      priority: 20,
      topbar: {
        text: "לפני החורף: מצלמת חוץ צריכה לעמוד בגשם",
        link: { label: "למדריך", href: "/guides/what-affects-security-camera-cost/" },
      },
      source: "data/guides.ts — ״מצלמת חוץ צריכה לעמוד בגשם, בשמש ישירה ובחום, ולראות בחושך.״",
    },

    // Winter storms bring power cuts: the alarm FAQ's answer, and the season's one card.
    {
      id: "winter-power-2026",
      variant: "winter-power",
      kind: "seasonal",
      from: "2026-11-01T00:00:00+02:00",
      until: "2027-03-01T00:00:00+02:00",
      priority: 20,
      topbar: {
        text: "גיבוי סוללה: האזעקה מתריעה גם ללא חשמל",
        link: { label: "פרטים", href: "/services/alarm-systems/" },
      },
      dialog: {
        title: "מה קורה לאזעקה בהפסקת חשמל?",
        body: "מערכת עם גיבוי סוללה ממשיכה לפעול ולהתריע גם ללא חשמל. אזעקה ישנה שכבר לא מתריעה לנייד? בודקים אם לשדרג או להחליף.",
        call: "חייגו {phone}",
        whatsapp: "וואטסאפ",
        link: { label: "על מערכות אזעקה", href: "/services/alarm-systems/" },
        capDays: 14,
      },
      source:
        "data/services.ts — ״המערכת כוללת גיבוי סוללה וממשיכה לפעול ולהתריע גם ללא חשמל.״ · ״מערכת אזעקה ישנה שכבר לא מתריעה לנייד, או שנותנת התראות שווא״ · ״יש לנו כבר מערכת ישנה — משדרגים או מחליפים?״",
    },

    // Pesach: the weeks Israelis fly — the private-home page's own answer about watching the
    // house from abroad. Ends inside the seventh-day chag, which silences it anyway.
    {
      id: "holiday-abroad-pesach-2027",
      variant: "holiday-abroad",
      kind: "seasonal",
      from: "2027-04-01T00:00:00+03:00",
      until: "2027-04-28T00:00:00+03:00",
      priority: 20,
      topbar: {
        text: "בחו״ל בחג? רואים את הבית מהאפליקציה",
        link: { label: "פרטים", href: "/solutions/private-home/" },
      },
      source:
        "data/solutions.ts — ״אפשר לראות את הבית כשאנחנו…״ · ״כן — צפייה חיה ובהקלטות מהאפליקציה מכל מקום עם אינטרנט, והאזעקה שולחת התראה לנייד ברגע שמשהו קורה.״",
    },

    // The summer holidays: a home that stands empty is the alarm page's first case.
    {
      id: "vacation-alarm-2027",
      variant: "vacation-alarm",
      kind: "seasonal",
      from: "2027-07-01T00:00:00+03:00",
      until: "2027-09-01T00:00:00+03:00",
      priority: 20,
      topbar: {
        text: "בית ריק בחופשה? אזעקה עם התראות לנייד",
        link: { label: "פרטים", href: "/services/alarm-systems/" },
      },
      source:
        "data/services.ts — ״דירה או בית שנשארים ריקים במהלך היום, בחופשות או חלק מהשנה״ · ״מערכות אזעקה חוטיות ואלחוטיות עם גילוי פריצה, חיישנים והתראות מיידיות לנייד.״",
    },

    // The Tishrei holidays 2027 (Rosh Hashana to Sukkot): the same line as Pesach. Ends at noon
    // before the Iron Swords memorial day, which is quiet from then.
    {
      id: "holiday-abroad-tishrei-2027",
      variant: "holiday-abroad",
      kind: "seasonal",
      from: "2027-09-12T00:00:00+03:00",
      until: "2027-10-24T12:00:00+03:00",
      priority: 20,
      topbar: {
        text: "בחו״ל בחג? רואים את הבית מהאפליקציה",
        link: { label: "פרטים", href: "/solutions/private-home/" },
      },
      source:
        "data/solutions.ts — ״אפשר לראות את הבית כשאנחנו…״ · ״כן — צפייה חיה ובהקלטות מהאפליקציה מכל מקום עם אינטרנט, והאזעקה שולחת התראה לנייד ברגע שמשהו קורה.״",
    },
  ],
};
