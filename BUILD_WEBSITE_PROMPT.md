> **Historical — the original 2026 build prompt.** It predates every later rule (it still asks for
> `framer-motion`, removed 2026-08-30, and targets WCAG 2.0). Follow [CLAUDE.md](./CLAUDE.md), not this
> file.

# PHASE 3: FULL PRODUCTION BUILD & CONVERSION IMPLEMENTATION

# PROJECT: VISION SECURITY (וויז'ן סקיוריטי) — visionsecurity.co.il

# TARGET: COMPLETE FULL-STACK UI/UX, HEBREW COPYWRITING, & CLIENT-SIDE LOGIC

You are acting as the **Principal Frontend Engineer, Conversion UI/UX Lead, and Elite Hebrew Copywriter** inside the Antigravity IDE environment. Your objective is to take the initialized Next.js App Router workspace, strict RTL rules (`CLAUDE.md`), and folder skeletons, and **fully build out the complete production-ready website** for **Vision Security (visionsecurity.co.il)**.

Do not use placeholders, `lorem ipsum`, or incomplete stub components. Write fully functional, responsive, accessible (WCAG 2.0 AA / IS 5568), and beautiful React/Tailwind code with complete Hebrew copy.

---

## 🎨 PART 1: UI/UX & DESIGN SYSTEM EXECUTION

### 1.1 Color Palette Enforcement (Tailwind Classes)

- **Primary Navy (`#0A2540` / `bg-primary` / `text-primary`):** Use for hero backgrounds, headers, navigation bars, and trust/authority elements.
- **Secondary Tech Blue (`#1D75BD` / `text-secondary`):** Use for feature icons, borders, hover states, and service card highlights.
- **Electric Cyan CTA (`#06B6D4` / `bg-accent`):** Use EXCLUSIVELY for high-conversion action buttons ("חייגו עכשיו", "לקבלת הצעת מחיר") so they stand out sharply.
- **Clean Slate & Whites:** Use airy white/slate backgrounds (`bg-slate-50`) to maintain a clean, corporate, high-tech aesthetic.

### 1.2 RTL & Typography Strict Rules

- Use **Rubik** for bold, authoritative headings and **Heebo** / **Assistant** for readable body text.
- **MANDATORY RTL:** Use logical Tailwind properties (`ps-`, `pe-`, `ms-`, `me-`, `space-x-reverse`, `text-start`). Never use physical classes (`ml-`, `mr-`, `pl-`, `pr-`, `text-left`).

---

## 🧩 PART 2: ATOMIC & LAYOUT COMPONENTS (`/components`)

Build the following components with rich interactivity using `framer-motion` and `lucide-react`:

### 2.1 Navigation & Layout

- **`Navbar.tsx`**: Clean, sticky header with brand logo/name ("וויז'ן סקיוריטי"), navigation links (בית, שירותים + dropdown, ליווי בבנייה, אודות, פרויקטים, צור קשר), and a prominent Click-to-Call button: `055-6601006` formatted with a phone icon. Include a smooth mobile hamburger menu.
- **`Footer.tsx`**: Deep navy background featuring quick links, service coverage areas (מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום), business hours (א'-ה' 08:00-18:00, ו' 08:00-13:00), equipment brands list, and mandatory accessibility/privacy links.
- **`StickyContact.tsx`**: Mobile-only bottom floating action bar with two high-contrast buttons:
  1.  **Click-to-Call:** `tel:0556601006` ("חייגו אלינו")
  2.  **WhatsApp Chat:** Direct `https://wa.me/972556601006?text=שלום,+אשמח+לקבל+הצעת+מחיר+למערכות+אבטחה` ("וואטסאפ מהיר")

### 2.2 Lead Capture & Forms

- **`LeadForm.tsx`**: A client-side validated conversion form.
  - **Fields:** Full Name (שם מלא), Phone Number (טלפון - validated for Israeli mobile formats), Service Type (dropdown: ליווי פרויקט בבנייה, מצלמות אבטחה, אזעקה ומיגון, אינטרקום, בקרת כניסה, תשתיות תקשורת), Free Text Message (הודעה).
  - **Security:** Include a CSS-hidden honeypot input field (`bot_trap`) to block spam submissions silently without CAPTCHA friction.
  - **Action:** Simulate seamless client-side submission with success toast notification and configured destination email trigger (`info@visionsecurity.co.il`).

---

## 📄 PART 3: MASTER HOMEPAGE IMPLEMENTATION (`app/page.tsx`)

Build `app/page.tsx` strictly following the conversion section sequence:

1.  **Hero Section:** High-impact visual header. Headline: _"אבטחה שמתוכננת נכון — מהיסודות."_ Sub-headline featuring the full core one-liner. Include two large CTA buttons: Click-to-Call and Scroll-to-Form.
2.  **Trust Bar:** Authority strip displaying: _"מעל 10 שנות ניסיון מ-2014"_ · _"צוות טכנאים מוסמך מתח נמוך"_ · _"ליווי אישי בפיקוח בעל החברה"_ · Authorized brand logos/badges (Hikvision, Dahua, Provision-ISR, Risco, Ajax).
3.  **Core Services Grid:** 6 interactive cards linking to their respective dynamic pages, displaying clean icons, sharp summaries, and subtle hover effects.
4.  **The Flagship Differentiator Spotlight:** Dedicated breakout section highlighting **"ליווי פרויקטים ואבטחה בבנייה"**. Explain why real estate developers, contractors (קבלנים), and homeowners must plan low-voltage infrastructure _before_ pouring concrete to avoid expensive retrofit patch-jobs ("טלאים").
5.  **How It Works (5 Steps):** Visual step-by-step timeline: 1) שיחה ואפיון ➔ 2) תכנון והצעה שקופה ➔ 3) התקנה מקצועית ➔ 4) מסירה והדרכה ➔ 5) שירות ואחריות מקיפה.
6.  **Social Proof & Reviews:** Clean testimonial cards highlighting peace of mind ("שקט נפשי"), transparency, and clean installation quality, with an external button prompting users to see verified Google Reviews.
7.  **Dynamic Lead Capture Section:** Embed `LeadForm.tsx` alongside direct contact info, service coverage map/details, and business hours.

---

## 📂 PART 4: INNER PAGE IMPLEMENTATIONS

Build out rich, complete Hebrew copy for all inner routes:

- **`app/services/page.tsx`**: Complete service catalog grid with detailed technical overviews.
- **`app/services/[slug]/page.tsx` (All 6 Service Pages):** Build rich content templates for `/construction-guidance`, `/cctv`, `/alarm-systems`, `/intercom`, `/access-control`, and `/infrastructure`. Each page must include: specific target audience triggers, key technical specifications, localized FAQ accordion, and an embedded lead capture form.
- **`app/about/page.tsx`**: Tell the story of Vision Security founded in 2014. Emphasize direct owner supervision, certified technician training, value engineering ("משלמים רק על מה שצריך"), and Israeli standard compliance.
- **`app/projects/page.tsx`**: Showcase interactive project galleries featuring private residences, commercial spaces, and active construction sites (highlighting clean cabling and infrastructure). Include interactive Before/After sliders where applicable.
- **`app/reviews/page.tsx`**: Customer feedback showcase emphasizing contractor relationships, punctuality, and post-sale technical support.
- **`app/faq/page.tsx`**: Comprehensive SEO accordion answering all 7 core FAQs defined in Brief Section D5 (pricing, remote phone viewing, wireless vs. wired, warranty terms, and construction timeline coordination).
- **`app/contact/page.tsx`**: Dedicated conversion page featuring `LeadForm.tsx`, clickable phone/WhatsApp links, coverage area descriptions, and operating hours.

---

## ⚡ PART 5: SEO, SCHEMA, & PERFORMANCE QA

1.  **Structured Data (JSON-LD):** Inject valid `LocalBusiness`, `Service`, and `FAQPage` schema markup into the site head with accurate contact data (`055-6601006`, `info@visionsecurity.co.il`, domain `visionsecurity.co.il`).
2.  **Metadata:** Add rich Hebrew `title` and `description` meta tags to all pages targeted for Israeli local SEO.
3.  **Verification Check:** Run `npm run build` after implementing all pages to verify 0 compilation errors, valid TypeScript strict checks, and fully responsive layout boundaries.

**BEGIN PHASE 3 PRODUCTION WEBSITE BUILD NOW.**
