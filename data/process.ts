import type { ProcessStep } from "@/lib/types";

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
    title: "שירות ואחריות",
    description: "נשארים לצידכם עם תמיכה שוטפת, שנת אחריות על ההתקנה ואחריות יצרן.",
  },
];
