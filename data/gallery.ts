/**
 * The /gallery/ rows (CLAUDE.md §15). Every tile is a manifest entry placed at
 * ("/gallery/", "generated"); a row lists the entry ids it shows, in order, and a tile that is not
 * approved simply drops out. The row names and intros are the old /projects/ categories, approved
 * by the owner on 2026-11-02 (docs/business-facts.md §J). No count, no city, no claim of a job.
 */
export interface GalleryRow {
  id: string;
  title: string;
  intro?: string;
  /** Two columns for the pairs, three elsewhere. */
  cols: 2 | 3;
  ids: readonly string[];
}

export const galleryRows: readonly GalleryRow[] = [
  {
    id: "homes",
    title: "בתים פרטיים",
    intro: "מצלמות, אזעקה ואינטרקום עם חיווט מוסתר ואסתטי.",
    cols: 3,
    ids: ["home-main", "services-alarm-systems-main", "gallery-generated-1"],
  },
  {
    id: "business",
    title: "עסקים וחנויות",
    intro: "מעקב ובקרת כניסה לעסק ולחנות — עם צפייה מהנייד.",
    cols: 3,
    ids: ["solutions-business-main", "gallery-generated-2", "services-access-control-main"],
  },
  {
    id: "residential",
    title: "בנייני מגורים",
    intro: "אינטרקום וידאו ובקרת כניסה לכניסות ולדיירים.",
    cols: 3,
    ids: ["services-intercom-main", "solutions-residential-building-main", "gallery-generated-3"],
  },
  {
    id: "construction",
    title: "אתרי בנייה",
    intro: "תשתית מתח נמוך שמתכננים בשלב השלד, בתיאום עם הקבלן.",
    cols: 3,
    ids: ["construction-main", "solutions-construction-site-main", "gallery-generated-4"],
  },
  {
    id: "equipment",
    title: "הציוד מקרוב",
    cols: 3,
    ids: [
      "gallery-generated-8",
      "guides-access-control-for-residential-buildings-lead",
      "gallery-generated-7",
    ],
  },
  {
    id: "planning",
    title: "ההבדל שבתכנון מראש",
    intro: "תשתית שמתוכננת בשלב הבנייה נעלמת בתוך הקירות — במקום חיווט גלוי בדיעבד.",
    cols: 2,
    ids: [
      "construction-pair-1",
      "construction-pair-2",
      "services-infrastructure-detail",
      "services-infrastructure-work",
      "gallery-generated-5",
      "gallery-generated-6",
    ],
  },
];

export const galleryCopy = {
  /** Bare subject: the layout's title template appends the brand. */
  metaTitle: "גלריה: כך נראית התקנה של מערכות אבטחה",
  title: "גלריה",
  subtitle:
    "הדמיות להמחשה: כך נראית התקנה של מצלמות, אזעקה, אינטרקום ובקרת כניסה — בבית, בעסק, בבניין ובאתר בנייה.",
} as const;
