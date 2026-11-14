/**
 * The fleet live-kit's settings for visionsecurity.co.il — the announcement bar, the seasonal card
 * and the homepage updates strip (3locksmiths.co.il/fleet/live-kit). Read by
 * components/live/Live.tsx and by every scripts/live/ gate. The registers themselves are
 * content/live/_campaigns.mjs and content/live/_updates.mjs.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** The repo root — this file's own folder, never process.cwd() (a gate run from elsewhere). */
const ROOT = dirname(fileURLToPath(import.meta.url));

/** Data files that render one page per entry, and the route each entry's slug lives under. */
const ROUTE_OF_DATA = {
  "data/services.ts": "/services/",
  "data/solutions.ts": "/solutions/",
  "data/guides.ts": "/guides/",
  "data/cities.ts": "/service-areas/",
};

/**
 * `<file> — ״…״` pairs, read the way scripts/live/check-live-register.mjs reads them (its
 * quotesIn): the closing ״ is the one followed by the end, a separator (·, —, "(", "[") or the
 * next quote — never one inside a word, since Hebrew gershayim (חו״ל, ת״א) are the same character.
 * A file name may hold any letter, not only ASCII — the kit's own pattern since 2026-10-12.
 */
const FILE_RE = /([\p{L}\p{M}\p{N}_./@[\]-]+\.(?:tsx?|mjs|js|json|mdx?))\s*[—–-]\s*/gu;
const QUOTE_RE = /״(.+?)״(?=\s*(?:$|[·—([]|״))/g;
function quotesOf(file, source) {
  const hits = [...source.matchAll(FILE_RE)];
  const out = [];
  hits.forEach((h, i) => {
    if (h[1] !== file) return;
    const chunk = source.slice(
      h.index + h[0].length,
      i + 1 < hits.length ? hits[i + 1].index : undefined,
    );
    for (const q of chunk.matchAll(QUOTE_RE))
      for (const piece of q[1].split("…")) if (piece.trim()) out.push(piece.trim());
  });
  return out;
}

/** The page of one data-file entry: the last `slug: "…"` above the sentence, or null. */
function entryPage(file, text, piece) {
  const at = text.indexOf(piece);
  if (at < 0) return null;
  const slug = [...text.slice(0, at).matchAll(/\bslug:\s*"([a-z0-9-]+)"/g)].at(-1)?.[1];
  return slug ? `${ROUTE_OF_DATA[file]}${slug}/` : null;
}

export default {
  site: "visionsecurity.co.il",
  url: "https://visionsecurity.co.il",
  dir: "content/live",
  siteConfig: "site.config.json",

  /**
   * Calm pages: no seasonal line, no card (a safety or wartime line still shows). Exact paths, or
   * prefixes ending in "*". The post-submit page and the three legal pages (/legal/terms/ and
   * /contact/thank-you/ are also noindex). No page here tells the reader to call 100/101/102.
   */
  calm: ["/contact/thank-you/", "/legal/privacy/", "/legal/accessibility/", "/legal/terms/"],
  /**
   * No card here, but the bar is normal. /contact/ is the lead-form page — the card would compete
   * with it. The other three are the B2B construction pages (developers, contractors, site
   * managers): a homeowner tip would interrupt a different reader — per-page eligibility, as the
   * survey of 2026-10-11 advised.
   */
  noDialog: [
    "/contact/",
    "/construction/",
    "/services/construction-guidance/",
    "/solutions/construction-site/",
  ],

  /** The homepage strip sits in the site's own container width (components/ui/Container.tsx). */
  updatesContainerClass: "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8",

  /**
   * This site's own ⛔ patterns, on top of the fleet's. Each one is 🔶 (or ❌) in
   * docs/business-facts.md, ✅ there but not approved for these surfaces (the owner's answers of
   * 2026-11-02 and 2026-11-13, §J and §K, confirm facts for the pages, not wording for a live
   * line), or a promise this business does not make: no surface may state it. A line that states
   * a ✅ fact needs a stem change (or, for a fleet rule such as `warranty` in lib/live/claims.mjs,
   * an allowClaims entry below), its mutation re-test and the owner's approval of the wording
   * (CLAUDE.md §14). Word families, not phrases. Several also cover wordings the fleet list
   * catches, so this site does not depend on it.
   *
   * MUTATION-TESTED 2026-10-12 through the kit's own findClaim(text, true, claims, allowClaims):
   * 116 near-miss rewordings of every 🔶 row (tenure in digits and words, counts, prices, free
   * survey, financing, speed, hours, guarantees, credentials, brands, coverage, reviews, address,
   * owner, maintenance, emergency, rank). The stems before that caught 44 of them; these catch all
   * 116. Three held-out sets, each written after a round and scored once before being folded in,
   * scored 13/34, 19/34 and 25/36 on first pass — regex stems never cover every idiom, so read
   * new copy too. Zero hits on the 28 visible strings of the registers; of the 1,318 distinct
   * sentences the site shows, every one a site stem flags makes or raises such a claim, and a
   * random 250 of the rest were read and are claim-free. Left on purpose: city names (the city
   * pages describe their cities), "בכל מקום ש…" and "בזק" (product copy, and the telecom),
   * arbitrary "מ… ועד …" city pairs. Change a stem → re-run that test.
   *
   * Since then the owner confirmed several of those rows for the pages: the warranty and the
   * owner's supervision (2026-11-02), insurance, the free survey, the 24/7 emergency service and
   * nationwide service by arrangement (2026-11-13). No stem changed: each claim is still blocked
   * on a live line (the warranty by the fleet's `warranty` rule in lib/live/claims.mjs, the rest
   * by the stems below), and each stem's own comment says why.
   *
   * Mind Hebrew's final letters both ways — רישיון ≠ רישיונות, and משתלמ ≠ משתלם, ממליצ ≠ ממליץ:
   * write [נן] [מם] [צץ] [כך] [פף]. No `\b` (ASCII-only in JavaScript): a word end is
   * (?=$|[\s,.!?:;)—–-]). A word the site's own copy uses innocently needs a SERVICE word next to
   * it — fast, immediate, at night, 24/7 (a fast upload, an immediate alert, a camera that sees at
   * night are product facts); זמין never inside מזמינים; מוקד never inside מוקדם. These rules apply
   * to the visible copy only: the fleet calendar's labels answer to the fleet rules alone (kit,
   * 2026-10-12).
   */
  claims: [
    // §A — founded 2014 (✅): "מאז 2014" is true, anything older is false, and no line states
    // tenure in years — digits or words (the fleet rule knows the digit forms and "עשרות שנים"
    // only).
    // "ותיק" alone stays allowed: the city pages call old buildings ותיקים; "ותק" needs a word end
    // (מתח נמוך ותקשורת).
    {
      id: "tenure",
      re: /(?:עשר|עשרים|שלושים|ארבעים|חמישים|אחת עשרה|שתים עשרה|שלוש עשרה|ארבע עשרה|חמש עשרה|שש עשרה|שבע עשרה|שמונה עשרה|תשע עשרה)\s+שנ(?:ה|ים|ות)|(?:שני|שלושה|ארבעה|חמישה)\s+עשורים|עשור(?:ים)?\s+(?:ו?חצי|של)(?=$|[\s,.!?:;)—–-])|(?:יותר מ|למעלה מ|מעל |כמעט |(?:^|[\s(])כ)עשור|(?:^|[\s(])ותק(?=$|[\s,.!?:;)—–-])|ותק של|ותיקי (?:ה)?(?:תחום|ענף)|ותיק(?:ים|ה|ות)? (?:\S+ )?(?:ב|של )(?:ה)?(?:תחום|ענף|שוק)|(?:יותר מ-?|למעלה מ-?|מעל|\+)\s*\d{1,2}\s*שנ|\d{1,2}\s*\+?\s*שנ(?:ה|ים|ות)\s+(?:של\s+)?(?:ניסיון|ותק|בתחום|בענף|עבודה|התקנות|פעילות|בשוק|מאחורינו)|(?:מאז|משנת|מלפני)\s+(?:שנת\s+)?(?:19\d\d|200\d|201[0-3])|מאז שנות ה|(?:הוקמ|נוסד)(?:נו|ה)(?=$|[\s,.!?:;)—–-])|התחלנו (?:לפעול|לעבוד|להתקין)|דור (?:שני|שלישי|רביעי)|מסורת (?:של|משפחתית)|שנות ניסיון|מנוס(?:ה|ים|ות)(?=$|[\s,.!?:;)—–-])/,
    },
    // §D — no licence, certification, training or standard is on record; insurance is confirmed
    // ("מבוטחים" only, no carrier or policy type, owner 2026-11-13, §D/§K) but stays off the live
    // surfaces (noun and adjective: מוסמך and הסמכה; רישיון and רישיונות; תעודה, not תיעוד;
    // "עומדים בתקן", never "בהתאם להתקנה").
    {
      id: "credentials",
      re: /מוסמ[כך]|הסמכ|מורש[הית]|רי?שיו[נן]|רישוי|ביטוח|מבוטח|פוליס[הת]|ת[״"]י|תקן ישראלי|תו תקן|מכון התקנים|(?:עומד(?:ים|ת|ות)? ב|לפי |על פי |בהתאם ל|כנדרש ב)(?:כל )?(?:ה)?תק(?:ן|נים|נות|ינה)(?=$|[\s,.!?)])|דרישות (?:ה)?(?:תקן|תקינה|תקנים)|תקני (?:ה)?בטיחות|הכשר(?:ה|ות|ת)|תעוד(?:ה|ות|ת)|בוגר(?:י|ים|ת)? (?:בית ספר|בי[״"]ס|קורס|מכללה|הכשרה|ה?לימודי)|מאושר(?:ים|ת|ות)?(?=$|[\s,.!?:;)—–-])|משטר(?:ה|ת)|מוכח(?:ת|ים|ות)?(?=$|[\s,.!?:;)—–-])|(?:כל )?(?:ה)?אישורים (?:ה)?(?:נדרשים|דרושים|מתאימים|רשמיים)|בעלי (?:כל )?(?:ה)?אישורים|(?:חברה|עסק|קבלן|מתקין|מתקינים)\s+רשו[םמ](?:ה|ים)?/,
    },
    // §D — the warranty term is confirmed (1 year on the work and the equipment, owner 2026-11-02,
    // §D/§J), but no line states it (the fleet's line-copy rule blocks "אחריות"), and no promise,
    // guarantee or durability claim in other words ("אינו מהווה התחייבות" in the terms is a
    // disclaimer, so only WE committing counts).
    {
      id: "guarantee",
      re: /(?:מ|נ)תחייב|התחייבנו|התחייבות(?:נו)?\s+(?:ל|ש)|גרנטי|גארנטי|לכל החיים|ללא הגבלת זמן|לתמיד|מבטיחים|נבטיח|הבטח(?:ה|ות|ת|תנו)|מבטיח(?:ה|ים)? (?:לכם|לך|לכן)|מחזיק(?:ה|ות|ים)?\s+(?:מעמד\s+)?(?:שנים|לאורך שנים|לנצח|לעד|עשור|עשרות)|לא (?:י|ת)?תקלקל|לא מתקלקל|(?:בלי|ללא) (?:תקלות|דאגות)|לא (?:י|ת)אכזב|מבחן הזמן|לשנים קדימה|עמיד(?:ות|ה|ים)? (?:ל|לאורך )שנים|ביצועים יציבים לאורך|כיסוי (?:מלא )?(?:לכל |ל)?(?:תקלה|תקלות|נזק|נזקים)/,
    },
    // §D — copy may say "we install these brands", never imply authorization or quality by brand;
    // no brand names in any spelling (הייקוויז׳ן / היקויז׳ן, פרוויז׳ן / פרוביז׳ן, אג׳קס / אייג׳קס).
    {
      id: "brand-authorization",
      re: /יבואן|מפי[צץ]|משווק|נציג(?:ים|ה)? רשמי|רשמיי?ם?|הי+ק(?:ו|ב)+י?(?:ז|ש)|ד(?:א|ה|אה)ו+א?ה|פרו[וב]+יז|ריסקו|אי*ג[׳']קס|פימה|קומקס|יוניוו?יו|אקסיס|הניוול|פרדוקס|ויזוניק|איזוויז|ריאולינק|hikvision|dahua|provision|risco|ajax|pima|commax|uniview|axis|honeywell|paradox|visonic|ezviz|imou|reolink|ubiquiti|unifi|מטעם (?:ה)?יצרן|(?:מורש|מאושר|מוסמ|נציג|שותפ)\S*\s+(?:של\s+|מטעם\s+)?(?:ה)?יצרן|(?:ציוד|מוצרים|מוצר|מצלמות|רכיבים|חלקים)\s+(?:\S+\s+)?מקורי|מותג(?:ים|י)? (?:\S+ )?(?:ה)?(?:מוביל|מוכר|בינלאומי|עולמי|יוקרתי|טוב)|מיטב (?:ה)?(?:מותגים|מוצרים|יצרנים)|יצרנים (?:ה)?מובילים|חברות (?:ה)?מובילות/i,
    },
    // §B — the owner, a founder or a technician is never named or vouched for, and the owner's
    // supervision (confirmed 2026-11-02, §G/§J) is not approved for these surfaces ("הבעלים" alone
    // stays allowed: the business page uses it for the CUSTOMER's owner).
    {
      id: "owner-or-technicians",
      re: /בעל(?:ת|י)? החברה|בעלי העסק|(?:בעל|בעלת) העסק,?\s+(?:מלווה|מגיע|מגיעה|מפקח|מפקחת|בעצמו|בעצמה)|הבעלים (?:שלנו|מלווה|מלווים|מגיע|מגיעים|מפקח|מפקחים|בעצמו)|פיקוח (?:אישי|צמוד)|בפיקוח|מנכ[״"]ל|מייסד(?:ת|ים)?(?=$|[\s,.!?:;)—–-])|טכנאי(?:ם|ות)?\s+(?:ה)?(?:מנוסים|מקצועיים|מוסמכים|ותיקים|מומחים|ראשי|שלנו)|ה(?:טכנאי|מתקין|חשמלאי)(?:ם|ות|ים)? (?:\S+ )?שלנו/,
    },
    // §E — the free site survey is confirmed (owner 2026-11-13, §E/§K) but not approved for these
    // surfaces: no line offers it, or anything else free, in any wording ("על חשבוננו",
    // "הבדיקה עלינו", "לא יעלה לכם שקל").
    {
      id: "free",
      re: /(?:ללא|בלי|אין)\s+(?:כל\s+|שום\s+)?(?:תשלום|חיוב|עלות|עלויות|כסף|התחייבות|תמורה)|חינ[םמ]|על חשבוננו|על חשבון (?:ה)?(?:בית|חברה)|(?:בדיקה|סקר|ייעוץ|ביקור|פגישה|הצעה|אפיון|סיור|הערכה)\S*\s+(?:\S+\s+)?עלינו(?=$|[\s,.!?:;)—–-])|לא (?:יעלה|תעלה|עולה|עולים|יעלו)\s+(?:לכם\s+|לך\s+)?(?:שקל|כסף|כלום|אגורה)|(?:^|[\s(])אגורה|(?:בלי|ללא|לא צריך|אין צורך)\s+לשלם(?!\s+פעמיים)|לא תשלמו|לא משלמים (?:על|כלום|שקל)/,
    },
    // §E — no instalments, financing or payment terms.
    {
      id: "financing",
      re: /תשלומים|תשלום חודשי|החזר חודשי|לחודש(?=$|[\s,.!?)])|מימון|ריבית|קרדיט|הוראת קבע|ליסינג|(?:מחלקים|לחלק|חלוקת|לפרוס|פורסים|פריסת)\s+(?:את\s+)?(?:ה)?(?:תשלום|סכום|עלות|מחיר)|משלמים (?:רק )?(?:אחרי|לאחר|בסוף|בסיום)|תשלום (?:רק )?(?:אחרי|לאחר|בסוף|בסיום|אחד|חד[- ]?פעמי)|לשלם (?:\S+ )?(?:בהדרגה|בחלקים|בנוחות|לאורך)|(?:תשלום|תשלומים) (?:ב)?(?:הדרגה|חלקים|נוח)/,
    },
    // §E — no response or lead-time promise and no punctuality claim. "מהיר" / "מיד" count only
    // after a SERVICE word: a fast upload, a quick WhatsApp message or an immediate ALERT are
    // product facts the site states, and a tip may repeat them.
    {
      id: "response-time",
      re: /תוך\s*(?:\d+\s*)?(?:דק|שעה|שעות|ש[׳']|שעתיים|יום|יומיים|ימים|שבוע)|עוד (?:היום|השבוע|הערב|החודש)|(?:^|[\s(])ו?נגיע(?=$|[\s,.!?:;)—–-])|(?:^|[\s(])ו?מגיעים(?=$|!)|באותו (?:ה)?(?:יום|שבוע)|בו ביום|ביום (?:ה)?(?:הזמנה|פנייה|שיחה|הזמנת)|מהיום (?:להיום|למחר)|למחרת|כבר מחר|מחר בבוקר|זמני? (?:ה)?(?:תגובה|הגעה|מענה)|בהקדם|זריז|(?:(?:ה)?(?:התקנה|התקנות|שירות|מענה|תגובה|הגעה|טיפול|תיאום|ביצוע|תיקון|חזרה|יציאה|זמינות|צוות)|טכנאי\S*|מתקין\S*|מגיעים|נגיע|נתקין|מטפלים|נטפל|חוזרים|נחזור|עונים|נענה|נענים|יוצאים|נצא|מתחילים|נתחיל|מבצעים|נבצע|זמינים)\s+(?:\S+\s+){0,2}(?:ו?ב?מהירות|ו?מהיר(?:ה|ים|ות)?|מהר|מייד|מיד|ו?מיידי(?:ת|ים|ות)?|בזמן קצר|תוך זמן קצר|ללא דיחוי|בלי דיחוי)(?=$|[\s,.!?:;)—–-])|(?:אנחנו |אנו )?בדרך (?:אליכם|אליך)|אנחנו בדרך|(?:בלי|ללא|אין) (?:לחכות|המתנה|זמן המתנה|עיכוב|עיכובים|תור|תורים|רשימת המתנה)|מגיעים בזמן|עמידה בזמנים|עומדים בזמנים/,
    },
    // §E — no maintenance contract, monitoring or after-sales commitment. "מוקד" counts as a
    // connection or a service (חיבור למוקד, שירותי מוקד) — never "מוקדם" (early: a planning tip
    // says it) or a bare item in a list of exclusions.
    {
      id: "maintenance-or-monitoring",
      re: /חוזה (?:שירות|תחזוקה)|הסכם (?:שירות|תחזוקה)|מנוי|תחזוקה (?:שוטפת|שנתית|תקופתית|מונעת|קבועה)|שירות (?:תחזוקה|שנתי)|בדיק(?:ה|ות) תקופתי|ביקור(?:ים)? תקופתי|(?:חיבור|מחובר\S*|קישור|שירותי|ספק|חברת)\s+(?:ל|ה)?מוקד|למוקד|מוקד (?:ה)?(?:אבטחה|ביטחון|שליטה|בקרה|24)|מוקדי (?:ה)?(?:אבטחה|ביטחון)|ניטור|השגח|שירות (?:ש)?(?:אחרי|לאחר) (?:ה)?(?:מכירה|התקנה)|השירות שאחרי|תמיכה (?:\S+ )?(?:שוטפת|שוטפים|קבועה)|תמיכה טכנית|שירות ותמיכה|(?:בדיק|ביקור|טיפול|שירות|תחזוק|ביקורת)\S*\s+(?:\S+\s+)?(?:שנתי|תקופתי|חודשי|קבוע|שוטף)(?:ת|ים|ות|ה)?(?=$|[\s,.!?:;)—–-])/,
    },
    // A price in any spelling the fleet list misses ("אלף שקל", "לכל כיס", "משתלם", "בזול", "כמה
    // עולה", "עלויות" — the fleet's עלות misses its plural). Never a bare שקל: "מה שקל" is "what
    // is easy" (data/services.ts says it) and משקל is weight.
    {
      id: "price-sign",
      re: /₪|ש[״"']ח|(?:אלף|אלפיים|אלפי|אלפים|מאות|עשרות|כמה|מיליון|מאה|מאתיים)\s+(?:שקל|שקלים|ש[״"']ח)|שקל אחד|משתל[מם]|אטרקטיבי(?:ת|ים|ות)?|תחרותי(?:ת|ים|ות)?|עלויות|לכל כיס|את הכיס|תמחור|מתומחר|כמה (?:זה )?(?:עולה|עולות|עולים|תעלה|יעלה|יעלו)|אותיות קטנות|(?:עלויות|תוספות|הפתעות) נסתרות|(?:יופיע|יופיעו|תופיע|מופיע|מופיעה|מופיעים) בחשבון|כל שקל|שווה את (?:ה)?(?:כסף|מחיר)|(?:משלמים|לשלם|תשלמו) רק על|(?:בפחות מ|החל מ|מתחיל(?:ים)? מ|במחיר של|בעלות של)-?\s*(?:\d[\d,]*|אלף|אלפיים|מאה|מאתיים)|(?:^|[\s(])[בו]?זול(?:ה|ים|ות)?(?=$|[\s,.!?:;)—–-])/,
    },
    // §F — service beyond the core areas, by arrangement ("שירות ארצי בתיאום"), is confirmed (owner
    // 2026-11-13, §K), but same-quality service in every city and any callout fee are not (§F),
    // and no line talks coverage at all. ("בכל רחבי הבית" and "בכל אזורי הבית" stay allowed —
    // tips, not coverage claims.)
    {
      id: "coverage",
      re: /ארצי|[במל]כל (?:ה)?(?:ארץ|מדינה|אזור|מרכז|שרון|גוש דן|צפון|דרום)(?=$|[\s,.!?:;)—–-])|[במ]כל (?:ה)?(?:ערים|עיר)(?=$|[\s,.!?:;)—–-])|[במל]כל ישראל|[במל]כל (?:רחבי|ערי) (?:ה)?(?:ארץ|מדינה|ישראל|אזור|מרכז|שרון|גוש|צפון|דרום)|[במל]כל מקום בארץ|פריסה|פריפרי|מחוץ ל(?:ה)?(?:גוש|שרון|מרכז|אזור|עיר)|באזור(?:כם|כן|ך)|באזור של(?:כם|כן|ך)|קרוב(?:ים|ה)? (?:אליכם|אליך|אליכן)|בסביבתכם|בסביבה שלכם|מגיעים (?:לכל|אליכם|עד|גם)|עד אליכם|(?:מתקינים|עובדים|פועלים|זמינים|נות[נן](?:ים|ת|ות)? שירות)\s+גם\s+ב(?!(?:ה)?(?:עסק|בית|בתי|דיר|בניין|בנייני|משרד|מחסנ|חנו|פרויקט|מבנ))|מדן ועד|מצפון לדרום|(?:^|[\s(])ו?עד (?:אילת|באר שבע|ה?נגב|ה?גליל|נהריה|קריית שמונה|חיפה|ה?צפון|ה?דרום|ירושלים)|(?:מכסים|מכסה)\s+(?:את\s+)?(?:כל\s+)?(?:ה)?(?:ארץ|אזור|מרכז|שרון|גוש|צפון|דרום|ערים|עיר)|אזור(?:י)? (?:ה)?(?:שירות|פעילות) (?:ה)?(?:קבוע )?(?:שלנו|שאנחנו)|נות[נן](?:ים|ת|ות)? שירות ב|(?:אנחנו |אנו |ש)משרתים|אנחנו (?:גם )?שם(?=$|[\s,.!?:;)—–-])/,
    },
    // Hours — the business keeps the office hours in business-facts §A plus a 24/7 emergency
    // service (owner 2026-11-13, §E1/§K); no line states hours, availability or the emergency
    // service (the next stem). A camera that records 24/7 or sees at night is a product fact, not
    // hours, so night and 24/7 count only for the SERVICE (and "מזמינים" is to order, never זמין).
    {
      id: "hours",
      re: /(?<!(?:מקליט|הקלט|מצלמ|מתעד)\S*\s+)24\s*[/\-–×x]\s*7(?!\s*ל?(?:מקליט|הקלטה|צילום))|(?<!(?:מקליט|הקלט|מצלמ|מתעד)\S*\s+)24 שעות|מסביב לשעון|(?:גם|אף) ב(?:ימי\s+)?(?:שבת|שבתות|חג|חגים|שישי|סופ״ש|סוף השבוע|סופי שבוע)|מוצאי שבת|מוצ״ש|(?:עונים|זמינים|פתוחים|עובדים|מגיעים|מתקינים|שירות|מענה|פועלים|נענים|כוננות|בכוננות|טכנאי\S*)\s+(?:\S+\s+){0,2}(?:גם\s+|אף\s+)?ב(?:ימי\s+)?(?:לילה|לילות|ערב|ערבים|שבת|שבתות|חג|חגים|סופ״ש|סופי שבוע|סוף השבוע|שישי|שעות (?:ה)?(?:לילה|ערב|מאוחרות|הקטנות))(?=$|[\s,.!?:;)—–-])|פתוח(?:ים|ה)?\s+(?:גם|עד|כל|בכל|תמיד|עכשיו|היום|24|מסביב|ב(?:ימי\s+)?(?:שבת|שישי|ערב|לילה|חג|סופ))|(?:אנחנו|אנו)\s+פתוחים|(?:^|[\s(])[ובל]?זמי(?:ן|נים|נה)(?=$|[\s,.!?:;)—–-])|זמינות (?:מלאה|גבוהה|24|מסביב|תמידית|בכל|גם|ב(?:שבת|לילה|ערב|חג|סופ))|\d{1,2}:\d{2}|[אבגדהו][׳']\s*[-–]\s*[אבגדהו][׳']|עד השעה|מהשעה|משעה|שעות פעילות(?=$|[\s,.!?:;)—–-])|שעות (?:ה)?פעילות (?:שלנו|מורחבות|נוחות|גמישות|ארוכות)|(?:מענה|זמינים|עונים|שירות|פתוחים|מגיעים)\s+(?:\S+\s+)?(?:גם\s+)?מחוץ לשעות|(?:ב|ל)?שעות (?:ש)?(?:נוחות|מתאימות) לכם|(?:ב|ל)?שעה (?:ש)?(?:נוחה|מתאימה) לכם|(?:ב)?זמן (?:ש)?נוח לכם|(?:עונים|זמינים|זמין|זמינה|פתוחים|פתוח|שירות|מענה|נגיע|מגיעים|נענים|טכנאי\S*)\s+(?:\S+\s+){0,2}(?:בכל|לכל)\s+(?:זמן|עת|רגע|שעה)(?=$|[\s,.!?:;)—–-])|כל שעות|יו?מם ולילה|יום ולילה|כל ימות השבוע|(?:7|שבעה) ימים בשבוע|(?:פתוחים|זמינים|עובדים|עונים|שירות|מענה)\s+(?:\S+\s+)?(?:7|שבעה)\s+ימים|עונים תמיד|תמיד עונים|(?:חייגו|התקשרו|צלצלו|דברו איתנו|לדבר איתנו|להתקשר|לחייג)\s+(?:\S+\s+){0,2}(?:עכשיו|כעת)(?=$|[\s,.!?:;)—–-])|(?:טכנאי|מתקין|נציג)\S*\s+(?:\S+\s+)?(?:עכשיו|כעת)(?=$|[\s,.!?:;)—–-])/,
    },
    {
      id: "emergency",
      re: /חירום|דחו(?:ף|פה|פים|פות)|בהול|sos|קו (?:חם|פתוח)|כוננות|(?:טכנאי\S*|תורן) כונ[נן]|כונ[נן] (?:חירום|תורן)|נפרצ(?:תם|תן|ת|ו|נו)(?=$|[\s,.!?:;)—–-])|פרצו (?:לכם|אליכם|לבית)/i,
    },
    // §B, §C — no profile anywhere, no genuine review (data/testimonials.ts is invented copy).
    // Advice stays allowed — "ממליצים לבדוק…" is a tip — so only CUSTOMERS recommending counts.
    {
      id: "reviews",
      re: /(?:לקוחות|דיירים|ועדים|יזמים|קבלנים)\S*\s+(?:\S+\s+)?(?:ממליצ|המליצ|מרוצ|מעיד|כותב|אומר|מרגיש|מדרג|חוזר|מספרים|מספרות)|(?:שירות|עבודה|צוות|יחס)\s+(?:\S+\s+)?(?:מעולה|מצוין|מושלם|מדהים|אדיב)(?=$|[\s,.!?:;)—–-])|ממליצים עלינו|המליצו עלינו|(?:^|[\s(])ממלי[צץ]ה?(?=$|[\s,.!?:;)—–-])|ממלי[צץ](?:ה|ים|ות)? (?:בחום|מאוד|בלב שלם|לכולם)|המלצות (?:ה)?(?:לקוחות|מלקוחות|חמות|רבות|מצוינות|שלנו|על)|מכתבי המלצה|קיבלנו המלצ|(?:אומרים|מספרים|כותבים|מדברים) עלי(?:נו|ו)|ההמלצות (?:\S+ )?(?:מדברות|שלנו|מלקוחות|של לקוחות)|מדבר(?:ות|ים)? בעד עצמ|עדויות|מעידים|חוות דעת|כוכבים|דירוג(?!\s+(?:ה)?(?:עמידות|IP|אטימות|הגנה|מים))|מדורג|דורג|מרוצים|שביעות רצון|(?:^|[\s(])דרגו|ביקור(?:ת|ות)/,
    },
    {
      id: "external-profile",
      re: /גוגל|google|פייסבוק|facebook|אינסטגרם|instagram|טיקטוק|tiktok|עסק שלי/i,
    },
    // §A1 — no address, no company number on record ("בכתובת info@…" is the email, not a place).
    {
      id: "address",
      re: /סניף|אולם (?:ה)?תצוגה|חדר (?:ה)?תצוגה|משרד(?:ים|י)? (?:\S+ )?שלנו|משרד(?:נו|ינו)|כתובת(?!\s*[A-Za-z])(?!\s+(?:ה)?(?:מייל|דוא|אימייל|אתר))|ח[.״"]פ|עוסק מורשה|בקרו אותנו|בואו לבקר|מוזמנים לבקר|נשמח לארח|(?:לבקר|קפה|פגישה|ביקור) (?:אצלנו|במשרד)/,
    },
    // §G — no verifiable portfolio, and no volume in any number or word (עשרות / מאות / אלף /
    // 500+). A camera count alone stays allowed — "מקליט ל-16 מצלמות" is a spec.
    {
      id: "portfolio",
      re: /פרויקטים שביצענו|עבודות שביצענו|ש(?:ביצענו|השלמנו|התקנו)(?=$|[\s,.!?:;)—–-])|(?:ראו|צפו|הציצו|גלריית|גלריה|תיק)\s+(?:את\s+|ב|של\s+)?(?:ה)?(?:פרויקטים|עבודות)|(?:עשרות|מאות|אלפי|רבבות|אלף|אלפיים|מאה|מאתיים)\s+(?:\S+\s+){0,2}(?:ה)?(?:פרויקטים|התקנות|לקוחות|בתים|דירות|בניינים|עסקים|משפחות|קבלנים|יזמים|ועדים|ועדי)|(?:מעל|יותר מ-?|למעלה מ-?)\s*(?:\d[\d,]*|אלף|מאה|מאות|אלפיים)\s*(?:ה)?(?:פרויקטים|התקנות|לקוחות|בתים|דירות|בניינים|עסקים|משפחות|מצלמות|מערכות)|\d[\d,]*\s*\+\s*(?:פרויקטים|התקנות|לקוחות|בתים|דירות|בניינים|עסקים|משפחות|מצלמות|מערכות)|\d{2,}[\d,]*\s+(?:פרויקטים|התקנות|לקוחות|בתים|דירות|בניינים|עסקים|משפחות|מערכות)|התקנו (?:כבר|מעל|יותר|\d|אלף|מאות|עשרות)|(?:כבר|ביצענו|השלמנו) (?:\S+ )?(?:מעל|יותר מ-?|למעלה מ-?)\s*(?:\d|אלף|מאה|מאות|אלפיים)|(?:כבר|ביצענו|השלמנו) (?:\S+ )?(?:אלפי|מאות|עשרות|אלף)/,
    },
    // Rank or score, in any wording ("מהגדולים בארץ" about a city's industrial zone is a fact
    // about the city, so a rank word needs its own word start).
    {
      id: "rank",
      re: /מספר\s*(?:1|אחת|אחד)(?=$|[\s,.!?)])|מס[׳']\s*(?:1|אחת|אחד)|מקום (?:ה)?ראשון|הכי (?:טוב|מומל[צץ]|זול|מקצועי|גדול|ותיק|אמין)|מומל[צץ](?:ים|ת|ות)? ביותר|(?:חברה|החברה|מתקין|המתקין|מתקינים|המתקינים) (?:ה)?(?:הכי )?מומל[צץ]|המוביל|מוביל(?:ים|ה|ות)? (?:בתחום|בענף|בארץ|בישראל|במרכז|באזור|בשוק)|הטוב(?:ה|ים)? ביותר|(?:^|[\s(])ה?טוב(?:ה|ים)? (?:בארץ|בישראל|בתחום|באזור|במרכז)|(?:^|[\s(])ה?גדול(?:ה|ים)? (?:ביותר|בישראל|בארץ|בתחום)|נבחרנו|הראשונים בתחום|(?:ללא|אין) (?:מתחרים|תחרות)|אין כמו(?:נו|תנו)|אין (?:עוד )?כמו (?:ה)?(?:צוות|חברה|שירות|וויז)|אין שני לנו|מובחר(?:ת|ים|ות)?|\d[.,]\d\s*ב?גוגל|ציון\s*\d/,
    },
  ],

  /**
   * Files this site renders but cannot vouch for: no bar line or card may cite them — the register
   * gate fails a line whose source quotes one, linked or not (exact files, or folders ending in
   * "/"). pageOfSource only reaches a LINKED line; for an unlinked one (the evergreen line, the
   * wartime line) this list is the only source guard (kit README, 2026-10-12). MUTATION-TESTED
   * 2026-10-12 on a scratch copy: a quote from each entry, planted in the evergreen, wartime,
   * linked and card lines, failed the gate; Hero.tsx still passed; with this list switched off,
   * the planted testimonial passed. The kit does NOT read an _updates.mjs item's source against
   * it (that names a commit or a deploy) — read an update's source by eye. Each entry is invented
   * or unsourced showcase content in docs/business-facts.md, or a showcase of claims no live line
   * may repeat:
   *   - data/testimonials.ts (§C) — five invented five-star testimonials, STILL LIVE on / and
   *     /reviews/: replacing or removing them is the owner's call, not part of this change;
   *   - components/sections/Testimonials.tsx, components/ui/StarRating.tsx (§C) — the section
   *     that presents them ("לקוחות ממליצים") and the stars that draw their invented ratings;
   *   - app/reviews/ (§B, §C) — the page built on them. Since 2026-11-14 its description and
   *     highlight cards state only ✅ company facts (no punctuality or after-sales promise any
   *     more), but the page still presents the invented testimonials;
   *   - app/gallery/, content/images/ (§G, CLAUDE.md §15) — renderings and their captions are
   *     illustrations, never a source a tip may quote;
   *   - components/sections/TrustBar.tsx (§B, §D — "trust-bar badges") — since 2026-11-13 it
   *     renders TRUST_FACTS (all ✅) and the BRANDS row; six of the seven facts and every brand
   *     name are claims a live line may not make, so it stays uncitable;
   *   - app/about/ (§B, §D name it) — the owner's role ("בפיקוח וניהול אישי של בעל החברה"), a
   *     tenure stat ("+10 שנות ניסיון"), value wording no register row backs ("מחיר הוגן",
   *     "הנדסת ערך אמיתית") and the two synthetic figures above their AI note (CLAUDE.md §15).
   *     Its "מאות" satisfied-projects and "5.0" stats were removed on 2026-11-02 (§B, §J).
   * components/sections/Hero.tsx shows four TRUST_FACTS and the 24/7 emergency button but stays
   * citable: the approved evergreen line quotes only its claim-free headline, and the stems above
   * guard the rest.
   */
  forbiddenSources: [
    "data/testimonials.ts",
    "components/sections/Testimonials.tsx",
    "components/ui/StarRating.tsx",
    "app/reviews/",
    "app/gallery/",
    "content/images/",
    "components/sections/TrustBar.tsx",
    "app/about/",
  ],

  /**
   * The page a quoted file renders, so a tip must link to the page that shows its sentences (the
   * gate checks it). A static page file renders one page. A data file renders one page per entry:
   * the entry is the last `slug: "…"` above each quoted sentence — EVERY quote of that file (each
   * piece around an ellipsis, a leading "…" included), and they must all sit on one page, or the
   * answer names them all and can never equal the link. Files that feed many pages (components,
   * data/faqs.ts, dynamic route files) answer null. Review of 2026-10-11: the first version read
   * only the first quote up to its first "…" and resolved the file from process.cwd(), so a quote
   * opening with "…", a second sentence from another page, or a gate run from another folder all
   * skipped the check. Since 2026-10-12 the kit asks once per quote (source = `<file> — ״<that
   * quote>״`); this still reads every quote it is given. Files resolve from this file's own
   * folder (ROOT) — the kit README's alternative to process.cwd().
   *
   * data/testimonials.ts is invented copy (docs/business-facts.md §C) and never a source: its
   * answer can never equal a link, so a linked tip quoting it fails the gate. A line without a
   * link is never asked here — forbiddenSources above is what stops it (since 2026-10-12).
   */
  pageOfSource: (file, source = "") => {
    if (file === "data/testimonials.ts")
      return "nowhere — data/testimonials.ts is invented copy (docs/business-facts.md §C), never a source";
    const page = /^app\/((?:[a-z0-9-]+\/)*)page\.tsx$/.exec(file);
    if (page) return `/${page[1]}`;
    if (!ROUTE_OF_DATA[file]) return null;
    let text;
    try {
      text = readFileSync(join(ROOT, file), "utf8");
    } catch {
      return null;
    }
    const quotes = quotesOf(file, source);
    if (!quotes.length) return null;
    // One page when every quote sits on it; otherwise a list that can never equal the link.
    const pages = new Set(quotes.map((q) => entryPage(file, text, q) ?? `no ${file} entry`));
    return [...pages].join(" + ");
  },
  allowClaims: [],
};
