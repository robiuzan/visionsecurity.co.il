import type { Faq } from "@/lib/types";
import { IN_CORE_AREAS, trustFactText } from "@/lib/site";

/**
 * General FAQ (brief.md Part D5) — feeds the /faq page and FAQPage JSON-LD.
 */
export const faqs: Faq[] = [
  {
    question: "כמה עולה להתקין מצלמות אבטחה?",
    answer:
      "המחיר תלוי במספר המצלמות, סוג הציוד ומורכבות ההתקנה. אנחנו נותנים הצעה שקופה אחרי אפיון קצר — בלי הפתעות ובלי לשלם על מה שלא צריך.",
  },
  {
    question: "אתם עובדים גם עם קבלנים ויזמים בזמן בנייה?",
    answer:
      "כן, זו ההתמחות שלנו. מנהל פרויקטים מטעמנו מתאם מול הקבלן ומנהל העבודה כדי לתכנן את התשתית בשלב הנכון — לפני שהקירות נסגרים.",
  },
  // These two replaced service-specific questions that /services/cctv/ and
  // /services/alarm-systems/ answer better and in context — the same question marked
  // up on two URLs is a structured-data problem (schema-graph.md §4). Both of these
  // are general by design, so no service page will want them back.
  {
    question: "מאיפה מתחילים — מה השלב הראשון?",
    answer:
      "בשיחה קצרה או בסיור בשטח. מבינים מה הנכס, מה מטריד אתכם ובאיזה שלב הפרויקט נמצא, ורק אחר כך בונים הצעה עם מיקומים, ציוד ומחיר ברור מראש. אין התחייבות בשלב הזה, ולא צריך לדעת מראש איזו מערכת אתם רוצים.",
  },
  {
    question: "מה קורה בסוף ההתקנה?",
    answer:
      "עוברים על המערכת יחד: בודקים כל רכיב, מכוונים את הזוויות בפועל ומלמדים אתכם להשתמש באפליקציה — צפייה חיה, הקלטות והתראות. לא עוזבים לפני שאתם יודעים להפעיל את המערכת בעצמכם.",
  },
  {
    question: "יש אחריות על ההתקנה?",
    // The confirmed term only, from TRUST_FACTS (business-facts §D, §J). No service or support
    // rider: service and maintenance contracts are 🔶 (§E) until the owner defines them.
    answer: `כן — ${trustFactText("warranty")}.`,
  },
  {
    question: "באילו אזורים אתם נותנים שירות?",
    // Beyond the core areas: by arrangement, with no project-size condition (owner, 2026-11-13, §K).
    // The same wording as the /service-areas/ answer block.
    answer: `${IN_CORE_AREAS} — ובשאר הארץ בתיאום מראש.`,
  },
  {
    question: "כמה זמן לוקחת התקנה?",
    // Confirmed by the owner in chat, 2026-11-13 (docs/business-facts.md §E1).
    answer:
      "התקנה ביתית סטנדרטית מסתיימת לרוב ביום עבודה אחד. בפרויקטים גדולים נתאם לוח זמנים מסודר מראש.",
  },
];
