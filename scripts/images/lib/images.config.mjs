/**
 * images.config.mjs — every site-specific constant of the images kit, in ONE place.
 *
 * Rendered by the Media Studio page-images toolkit (`port --site visionsecurity`) from
 * sites/visionsecurity/site.json, which stays the source of truth: `doctor` compares the people ids and
 * the banned stems below with that file and fails on a difference. manifest-rules.mjs,
 * check-images-out.mjs, images-status.mjs and lib/images.ts read everything site-specific from
 * here; nothing else in scripts/images/ knows this site.
 *
 * Pure data: no fs, no network, because lib/images.ts imports it at build time.
 *
 * Routes are RAW strings, the way the directories of out/ and the hrefs of the built pages carry
 * them (Hebrew stays literal there). Canonicals and sitemap <loc>s are percent-escaped: never
 * compare a route below with one of those.
 */

/** The site, as content/images/manifest.json names it. */
export const domain = "visionsecurity.co.il";

/**
 * Where each list lives: `{ file, const, nameKey, route }` for a TS array, or `{ dir, route }` for
 * a folder with one data file per row. `route` is a pattern over the row's strings; a null route
 * means the rows are only names (banned in alt text and file names), with no pages behind them.
 */
export const lists = {
  "services": {
    "file": "data/services.ts",
    "const": "services",
    "nameKey": "title",
    "route": "/services/{slug}/",
    "key": "services-{slug}"
  },
  "areas": {
    "file": "data/cities.ts",
    "const": "cities",
    "route": "/service-areas/{slug}/",
    "key": "cities-{slug}"
  },
  "articles": {
    "file": "data/guides.ts",
    "const": "guides",
    "route": "/guides/{slug}/",
    "key": "guides-{slug}"
  },
  "solutions": {
    "file": "data/solutions.ts",
    "const": "solutions",
    "nameKey": "name",
    "route": "/solutions/{slug}/",
    "template": "topic",
    "group": "solutions",
    "key": "solutions-{slug}"
  }
};

/** Every content route in order: a `{ route, template }`, or a `{ group }` standing for a list. */
export const layout = [
  {
    "route": "/",
    "template": "home"
  },
  {
    "route": "/services/",
    "template": "services-hub"
  },
  {
    "group": "services"
  },
  {
    "route": "/construction/",
    "template": "topic"
  },
  {
    "route": "/solutions/",
    "template": "topics-hub"
  },
  {
    "group": "solutions"
  },
  {
    "route": "/service-areas/",
    "template": "areas-hub"
  },
  {
    "group": "areas"
  },
  {
    "route": "/gallery/",
    "template": "gallery"
  },
  {
    "route": "/pricing/",
    "template": "pricing"
  },
  {
    "route": "/faq/",
    "template": "faq"
  },
  {
    "route": "/about/",
    "template": "about"
  },
  {
    "route": "/contact/",
    "template": "contact"
  },
  {
    "route": "/guides/",
    "template": "blog-index"
  },
  {
    "group": "articles"
  }
];

/** The routes that never carry a content image. */
export const excludedRoutes = [
  "/legal/privacy/",
  "/legal/terms/",
  "/legal/accessibility/",
  "/contact/thank-you/",
  "/404/",
  "/_not-found/",
  "/reviews/"
];

/** The gallery: the home of the disclosure note. */
export const galleryRoute = "/gallery/";

/** The about page, the only place a first name may appear in a caption. Null when there is none. */
export const aboutRoute = "/about/";

/** The index whose cards show the derived 480-px thumbnails. Null when there is none. */
export const blogIndexRoute = "/guides/";

/** A city page. No file may be shared between two of them. Null when the site has no city pages. */
export const cityRoutePattern = /^\/service-areas\/[^/]+\/$/;

/** The people in the frames, as manifest `people` ids. */
export const peopleIds = [
  "tech-a",
  "tech-b"
];

/** First names, allowed ONLY in a caption whose every placement is the about page. */
export const firstNamesHe = [
  "דמות א׳",
  "דמות ב׳"
];

/**
 * Always empty. No surname appears in any file of a site repo, and this file is in the repo, so
 * surnames and full names stay in site.json and the toolkit's own validators refuse them before an
 * alt or a caption ever reaches this manifest.
 */
export const bannedNamesHe = [];

/** Area and city tokens that may never sit inside a file name, beside the slugs of the area list. */
export const areaSlugs = [
  "tel-aviv",
  "ramat-gan",
  "givatayim",
  "herzliya",
  "raanana",
  "kfar-saba",
  "petah-tikva",
  "rishon-lezion",
  "holon",
  "netanya"
];

/** City names that are also ordinary nouns: refused only alone at the end of a clause. */
export const ambiguousCityNames = [
  "רעננה"
];

/** `public/images/<group>/<file>`: the toolkit's plan `group`s. */
export const fileGroups = [
  "home",
  "services",
  "areas",
  "cities",
  "about",
  "contact",
  "pricing",
  "gallery",
  "guides",
  "solutions"
];

/** The long edge the finish step resizes to and the byte budget of each size class. */
export const sizeClasses = {
  "large": {
    "longEdge": 1400,
    "maxBytes": 204800
  },
  "half": {
    "longEdge": 1200,
    "maxBytes": 174080
  },
  "tile": {
    "longEdge": 960,
    "maxBytes": 122880
  },
  "thumb": {
    "longEdge": 720,
    "maxBytes": 81920
  }
};

/** How long an alt and a caption may be: the toolkit's own limits (page-images lib/alt.mjs). */
export const textLimits = {
  "alt": {
    "min": 40,
    "max": 160
  },
  "caption": {
    "min": 40,
    "max": 200
  }
};

/** site.json claims.extraBanned: a plain substring, refused in any alt or caption. */
export const extraBanned = [
  "תמונה של",
  "לפני ואחרי",
  "מ״ר",
  "מ\"ר",
  "הדמיה",
  "בינה מלאכותית",
  "שלנו",
  "אצלנו",
  "הצוות",
  "מוסמך",
  "מוסמכ",
  "מורשה",
  "מורשים",
  "הסמכ",
  "רישיון",
  "ביטוח",
  "מבוטח",
  "תעוד",
  "יבואן",
  "מפיץ",
  "נציג רשמי",
  "מקורי",
  "שנות ניסיון",
  "מסביב לשעון",
  "באותו יום",
  "תוך שעה",
  "מיידי",
  "חינם",
  "ללא עלות",
  "ממליצ",
  "המלצ",
  "מתחייב",
  "מבטיח",
  "בעל החברה",
  "מנהל הפרויקטים",
  "בכל הארץ",
  "ארצי",
  "מספר אחת",
  "הטוב ביותר",
  "גוש דן",
  "מרכז הארץ",
  "וויז׳ן",
  "ויז׳ן",
  "וויז'ן",
  "ויז'ן",
  "סקיוריטי",
  "Vision Security"
];

/** site.json claims.extraBannedRegex: regular-expression sources, compiled with no flags. */
export const extraBannedRegex = [
  "(?<![A-Za-z0-9])(?:Hikvision|HIKVISION|hikvision|HiLook|Dahua|DAHUA|dahua|Provision|PROVISION|provision|Risco|RISCO|risco|Ajax|AJAX|ajax|Pima|PIMA|pima|Commax|COMMAX|commax)(?![A-Za-z0-9])",
  "הי+ק(?:ו|ב)+י?(?:ז|ש)|ד(?:א|ה|אה)ו+א?ה(?![א-ת])|(?<![א-ת])[ובלמהשכ]{0,2}פרו[וב]+יז[׳\\x27]?[ןנ]|(?<![א-ת])[ובלמהשכ]{0,2}(?:ריסקו|אי*ג[׳\\x27]קס|פימה|קומקס)(?![א-ת])",
  "(?<![א-ת])[ובלמהשכ]{0,2}(?:יד אליהו|נווה שאנן|פארק צמרת|שרונה|מתחם הבורסה|בורסה|ז׳בוטינסקי|רמת עמידר|שיכון ותיקים|תל בנימין|בורוכוב|גבעת רמב[״\"]ם|שינקין|הרצליה פיתוח|אחוזה|אם המושבות|כפר גנים|קריית אריה|סגולה|קריית מטלון|קריית שרת|נאות רחל|ג׳סי כהן|עיר ימים|רמת פולג|פולג|השרון)(?![א-ת])",
  "(?<![א-ת])[ובלמהשכ]{0,2}(?:ת״א|ר״ג|פ״ת|ראשל״צ)(?![א-ת])|(?<![א-ת])[ובלמהשכ]{0,2}שכונ[הת](?![א-ת])",
  "(?<![א-ת])[ובלמהשכ]{0,2}דייר(?:ים|ת|י|ות)?(?![א-ת])",
  "\\d[\\d,]*\\s*\\+?\\s*(?:מצלמות|נקודות|גלאים|טכנאים|לקוחות|פרויקט(?:ים)?|התקנות|דירות|בניינים|קומות|ערוצים)(?![א-ת])",
  "(?:עשרות|מאות|אלפי|אלף)\\s+(?:\\S+\\s+){0,2}(?:ה)?(?:פרויקטים|התקנות|לקוחות|בתים|דירות|בניינים|עסקים|מצלמות)",
  "פרויקט(?:ים)?\\s+(?:נבחר|מוצלח|ש(?:ביצענו|השלמנו|התקנו|ליווינו))|(?<![א-ת])גאים(?![א-ת])",
  "\\d\\s*(?:ס[״\"׳\\x27]?מ|סנטימטר|מטר(?:ים)?|מ׳|אינ[׳\\x27]?ץ|וולט|אמפר|וו?אט|מגה(?:\\s*פיקסל)?|טרה|ג׳יגה)(?![א-ת])|\\d\\s*(?:MP|Mp|K|GB|TB)(?![A-Za-z])|IP\\s*\\d{2}",
  "(?<![א-ת])[ושה]?(?:ביצענו|התקנו|חיווטנו|פרסנו|השחלנו|חיברנו|כיוונו|הרכבנו|החלפנו|שדרגנו|תיקנו|מצאנו|בדקנו|סיימנו|הגענו|מסרנו|תכננו|ליווינו|הקמנו|השלמנו)(?![א-ת])",
  "(?<![א-ת])[הו]?(?:הותקן|הותקנה|הותקנו|נמסר|נמסרה|תוקן|תוקנה|שודרג|שודרגה|הוחלף|הוחלפה)(?![א-ת])|הושלמ|הסתיימ|עובד שוב|פועל שוב|בהצלחה",
  "(?<![א-ת])אות[וה]\\s+(?:מצלמה|מצלמות|ארון|בניין|דירה|בית|לובי|מערכת|פאנל|נכס)",
  "(?<![א-ת])(?:לפי|על פי|בהתאם ל|עומד(?:ת|ים|ות)? ב)\\s*(?:ה)?תק(?:ן|נים|ינה)(?![א-ת])|(?<![א-ת])בתקן(?![א-ת])|(?<![א-ת])תקני(?:ת|ים|ות)?(?![א-ת])|תו תקן|(?<![א-ת])ת[״\"]י(?![א-ת])|מאושר",
  "(?<![א-ת])[הו]?(?:מומח|מנוס[הי]|מיומנ|מקצועי|מקצוענ)",
  "(?<![א-ת])המוביל(?:ה|ים|ות)?\\s+(?:בתחום|בענף|בארץ|בישראל|בשוק)",
  "(?<![א-ת])[הלבו]?(?:פורץ|פורצ(?:ים|ת)|פריצ(?:ה|ות|ת)|גנב(?:ים|ה)?|גניב(?:ה|ות|ת)|שודד(?:ים)?)(?![א-ת])",
  "איכות\\s+(?:ה)?(?:תמונה|צילום|הקלטה)|(?<![א-ת])[ובלמהשכ]{0,2}(?:צילום|קטע|סרטון)\\s+(?:\\S+\\s+)?(?:מצלמה|מהמצלמה|לילה|מסך)",
  "(?<![א-ת])תוך\\s*כ?(?:\\d|שעה|שעות|דקות|יום)",
  "(?<![א-ת])[ובלמהשכ]{0,2}(?:צוות|עובד|עובדי|עובדים|חברה|מנהלי?\\s+ה?פרויקט(?:ים)?)(?![א-ת])",
  "(?<![א-ת])אות[וה]\\s+(?:מסדרון|פרוזדור|מבואה|כניסה|קיר|חדר|מישורת|פודסט|מקום|חלל|נקודה|קומה)",
  "(?<![א-ת])תקנ?(?:ים|ות)?\\s+(?:ישראלי|אירופי|בינלאומי|הבנייה)|(?<![א-ת])בתקנות"
];

/** The disclosure texts, asserted verbatim on the built pages. */
export const noticeFile = "content/images/notice.json";
