---
name: page-imagery
description: What may be said about a picture on visionsecurity.co.il — the illustration rule (the honesty lives in the words), alt and caption rules in Hebrew, the site-wide note and its three placements, the eight fixed pair captions, the one-screen rule beside unconfirmed claims and role-naming sentences, and what never goes near a rendering. Use when writing or reviewing alt text, captions, gallery copy or any sentence next to an image. Triggers: "alt text", "caption", "תיאור תמונה", "the image note", "is this caption a claim", "gallery wording".
---

# Page imagery — the words

Read CLAUDE.md §15 first: every image is an AI rendering under one site-wide note, and the honesty rule lives in the words.

## The note (content/images/notice.json — the gate compares it verbatim)

- **Footer, every page:** «התמונות באתר הן הדמיות להמחשה — פרטים בגלריה.» — never «חלק מהתמונות» while every
  image is a rendering. When a real photo enters as `owner-supplied`, the footer and the gallery note change by
  hand.
- **`/gallery/`:** the full note, which also says the two figures are not real people even in the company shirt.
- **`/about/`:** under the team figure, exactly when it renders with people in it.

## Alt

One sentence of 40–160 characters, mostly Hebrew, describing only what is visible. A person is
«גבר בחולצת פולו» or an indefinite «טכנאי» — never «הטכנאי», never a name, never a role (owner, manager, team
member). Never: a city, neighbourhood or region; a maker or model; a date; a customer or tenant; a count; a
size with digits; a price; a rating; אחריות; a credential; a standard; «לפני ואחרי»; «הדמיה»; «AI»;
«שלנו», «אצלנו», «הצוות», «עובד». A screen is described as dark.

## Captions

Impersonal and in the present tense: what the step is for and how it is done, as the picture supports it.
Never a finding, a result or a job we did («התקנו», «ביצענו», «הושלם»). A problem frame says what is typical,
never what is wrong in the reader's property. Fear words stay out. On a city page: the building type and its
trade consequence, generically — never the city.

## The eight pair captions (fixed text; the operator sets them after `alt`)

| Frame                            | Caption                                                                    |
| -------------------------------- | -------------------------------------------------------------------------- |
| `construction-pair-1`            | `בלי תכנון: הכבל נשאר גלוי על הקיר, והתעלה נוספת אחרי סיום הבנייה.`        |
| `construction-pair-2`            | `בתכנון מראש: הכבל עובר בתוך הקיר, ועל הקיר נשארת רק נקודת הקצה.`          |
| `services-infrastructure-detail` | `לפני סידור: כבלים באורכים שונים מסתבכים בארון, וקשה לעקוב אחרי כל נקודה.` |
| `services-infrastructure-work`   | `אחרי סידור: כבלי מגשר קצרים באגדים נפרדים, וכל נקודה קלה למעקב.`          |
| `services-intercom-detail`       | `לפני החלפה: שפופרת ישנה על הקיר, וכבל גלוי עולה לאורך הצבע.`              |
| `services-intercom-work`         | `אחרי החלפה: מסך פנימי דק על הקיר, בלי כבל גלוי לידו.`                     |
| `gallery-generated-5`            | `לפני סידור: כבלים גלויים לאורך הקיר והתקרה של חדר המדרגות.`               |
| `gallery-generated-6`            | `אחרי סידור: תעלה אחת ישרה לאורך קו התקרה, והכבלים בתוכה.`                 |

## Next to a picture

- No person within one screen of the testimonials, of a sentence naming the owner, a project manager or a
  contact person, or of an unconfirmed claim (D19).
- No ImageObject, no rendering in `og:image` or JSON-LD; the image gate fails the build if one appears.
- The word «פרויקט» is fine (the flagship service carries it); «פרויקטים שביצענו», a count of projects, or
  «פרויקטים נבחרים» are not.
