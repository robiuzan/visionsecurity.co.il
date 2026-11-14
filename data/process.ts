import type { ProcessStep } from "@/lib/types";
import { trustFactText } from "@/lib/site";

/** End-to-end customer journey (BUILD prompt Part 3.5 / brief C2). */
export const processSteps: ProcessStep[] = [
  {
    title: "שיחה ואפיון",
    description: "מבינים את הצורך, התקציב ושלב הפרויקט — בשיחה קצרה או בסיור בשטח.",
  },
  {
    title: "תכנון והצעה שקופה",
    description: "בונים פתרון מותאם עם מיקומים, ציוד ומחיר ברור מראש, בלי אותיות קטנות.",
  },
  {
    title: "התקנה מקצועית",
    description: "טכנאי מתח נמוך מתקינים בצורה נקייה, בפיקוח אישי של בעל החברה.",
  },
  {
    title: "מסירה והדרכה",
    description: "בודקים הכול יחד ומלמדים אתכם להשתמש במערכת בביטחון.",
  },
  {
    // The confirmed term only, from TRUST_FACTS (business-facts §D, §J); no ongoing-support promise
    // (§E 🔶). Verb-led, like the four steps before it.
    title: "אחריות",
    description: `נותנים ${trustFactText("warranty")}.`,
  },
];
