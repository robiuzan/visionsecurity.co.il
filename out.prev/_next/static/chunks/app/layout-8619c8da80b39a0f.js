(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [185],
  {
    240: function (e, i, s) {
      (Promise.resolve().then(s.bind(s, 3295)),
        Promise.resolve().then(s.t.bind(s, 2972, 23)),
        Promise.resolve().then(s.t.bind(s, 9857, 23)),
        Promise.resolve().then(s.t.bind(s, 5081, 23)),
        Promise.resolve().then(s.t.bind(s, 7960, 23)));
    },
    3295: function (e, i, s) {
      "use strict";
      s.d(i, {
        Navbar: function () {
          return y;
        },
      });
      var n = s(7437),
        t = s(2972),
        a = s.n(t),
        r = s(9376),
        l = s(2265),
        o = s(9205);
      let c = (0, o.Z)("ShieldCheck", [
          [
            "path",
            {
              d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
              key: "oel41y",
            },
          ],
          ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
        ]),
        u = (0, o.Z)("ChevronDown", [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]);
      var d = s(3041);
      let h = (0, o.Z)("X", [
          ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
          ["path", { d: "m6 6 12 12", key: "d8bk6v" }],
        ]),
        f = (0, o.Z)("Menu", [
          ["line", { x1: "4", x2: "20", y1: "12", y2: "12", key: "1e0a9i" }],
          ["line", { x1: "4", x2: "20", y1: "6", y2: "6", key: "1owob3" }],
          ["line", { x1: "4", x2: "20", y1: "18", y2: "18", key: "yk5zj1" }],
        ]);
      var m = s(1535),
        g = s(4150),
        p = s(4508);
      function b(e) {
        let { children: i, className: s } = e;
        return (0, n.jsx)("div", {
          className: (0, p.cn)("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", s),
          children: i,
        });
      }
      function y() {
        let e = (0, r.usePathname)(),
          [i, s] = (0, l.useState)(!1),
          [t, o] = (0, l.useState)(!1);
        ((0, l.useEffect)(() => {
          let e = () => s(window.scrollY > 8);
          return (
            e(),
            window.addEventListener("scroll", e, { passive: !0 }),
            () => window.removeEventListener("scroll", e)
          );
        }, []),
          (0, l.useEffect)(() => {
            o(!1);
          }, [e]));
        let y = (i) => ("/" === i ? "/" === e : e.startsWith(i));
        return (0, n.jsxs)("header", {
          className: (0, p.cn)(
            "sticky top-0 z-50 bg-primary text-white transition-shadow",
            i ? "shadow-lg" : "border-b border-white/10",
          ),
          children: [
            (0, n.jsxs)(b, {
              className: "flex h-16 items-center justify-between gap-4 lg:h-20",
              children: [
                (0, n.jsxs)(a(), {
                  href: "/",
                  className:
                    "flex items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
                  "aria-label": "".concat(m.Ey.name, " — לדף הבית"),
                  children: [
                    (0, n.jsx)(c, { className: "h-8 w-8 text-accent", "aria-hidden": "true" }),
                    (0, n.jsx)("span", {
                      className: "font-heading text-lg font-bold sm:text-xl",
                      children: m.Ey.name,
                    }),
                  ],
                }),
                (0, n.jsx)("nav", {
                  className: "hidden items-center gap-1 lg:flex",
                  "aria-label": "ניווט ראשי",
                  children: m.qy.map((e) =>
                    "hasDropdown" in e && e.hasDropdown
                      ? (0, n.jsxs)(
                          "div",
                          {
                            className: "group relative",
                            children: [
                              (0, n.jsxs)(a(), {
                                href: e.href,
                                className: (0, p.cn)(
                                  "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
                                  y(e.href) && "text-accent",
                                ),
                                children: [
                                  e.label,
                                  (0, n.jsx)(u, { className: "h-4 w-4", "aria-hidden": "true" }),
                                ],
                              }),
                              (0, n.jsx)("div", {
                                className:
                                  "invisible absolute start-0 top-full z-10 w-72 translate-y-1 rounded-card bg-white p-2 text-primary opacity-0 shadow-xl ring-1 ring-slate-200 transition-all group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100",
                                children: g.uZ.map((e) =>
                                  (0, n.jsx)(
                                    a(),
                                    {
                                      href: "/services/".concat(e.slug),
                                      className:
                                        "block rounded-lg px-3 py-2 text-sm hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none",
                                      children: e.title,
                                    },
                                    e.slug,
                                  ),
                                ),
                              }),
                            ],
                          },
                          e.href,
                        )
                      : (0, n.jsx)(
                          a(),
                          {
                            href: e.href,
                            className: (0, p.cn)(
                              "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
                              y(e.href) && "text-accent",
                            ),
                            children: e.label,
                          },
                          e.href,
                        ),
                  ),
                }),
                (0, n.jsxs)("a", {
                  href: m.uw,
                  "data-cta": "header-call",
                  className:
                    "hidden items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-primary transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none lg:inline-flex",
                  children: [
                    (0, n.jsx)(d.Z, { className: "h-4 w-4", "aria-hidden": "true" }),
                    (0, n.jsx)("span", { dir: "ltr", children: m.Ey.phone }),
                  ],
                }),
                (0, n.jsx)("button", {
                  type: "button",
                  onClick: () => o((e) => !e),
                  className:
                    "rounded-lg p-2 text-white focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none lg:hidden",
                  "aria-expanded": t,
                  "aria-controls": "mobile-menu",
                  "aria-label": t ? "סגירת התפריט" : "פתיחת התפריט",
                  children: t
                    ? (0, n.jsx)(h, { className: "h-6 w-6" })
                    : (0, n.jsx)(f, { className: "h-6 w-6" }),
                }),
              ],
            }),
            t &&
              (0, n.jsx)("div", {
                id: "mobile-menu",
                className: "border-t border-white/10 bg-primary lg:hidden",
                children: (0, n.jsxs)(b, {
                  className: "flex flex-col gap-1 py-4",
                  children: [
                    m.qy.map((e) =>
                      (0, n.jsx)(
                        a(),
                        {
                          href: e.href,
                          className: "rounded-lg px-3 py-3 text-base font-medium hover:bg-white/10",
                          children: e.label,
                        },
                        e.href,
                      ),
                    ),
                    (0, n.jsx)("div", {
                      className: "mt-1 grid grid-cols-1 gap-1 border-t border-white/10 pt-3",
                      children: g.uZ.map((e) =>
                        (0, n.jsx)(
                          a(),
                          {
                            href: "/services/".concat(e.slug),
                            className:
                              "rounded-lg px-6 py-2 text-sm text-white/80 hover:bg-white/10",
                            children: e.title,
                          },
                          e.slug,
                        ),
                      ),
                    }),
                    (0, n.jsxs)("a", {
                      href: m.uw,
                      "data-cta": "header-call",
                      className:
                        "mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-base font-bold text-primary",
                      children: [
                        (0, n.jsx)(d.Z, { className: "h-5 w-5", "aria-hidden": "true" }),
                        (0, n.jsx)("span", { dir: "ltr", children: m.Ey.phone }),
                      ],
                    }),
                  ],
                }),
              }),
          ],
        });
      }
    },
    4150: function (e, i, s) {
      "use strict";
      s.d(i, {
        uZ: function () {
          return n;
        },
      });
      let n = [
        {
          slug: "construction-guidance",
          title: "ליווי פרויקטים ואבטחה בבנייה",
          tagline: "מנהל פרויקטים צמוד — מהתכנון והשלד ועד המסירה.",
          description:
            "אנחנו נכנסים לתמונה כבר בשלב התכנון, בצמוד ליזם ולמנהל העבודה בשטח, ומתכננים את תשתיות המתח הנמוך, המצלמות והתקשורת לפני שהקירות נסגרים. כך נמנעים מפתרונות 'טלאי' יקרים בהמשך, והמערכת נבנית נכון מהיסודות — עם מפרט אחיד וניהול אחד לכל הפרויקט.",
          icon: "construction-guidance",
          audience: "יזמים, קבלנים, מנהלי עבודה ובונים פרטיים.",
          highlights: [
            "תכנון תשתית מוקדם שמונע שבירת קירות ועלויות מיותרות",
            "מנהל פרויקטים אישי שמתאם ישירות מול הקבלן בשטח",
            "מפרט אחיד לכל שלבי הבנייה עד המסירה",
            "מעטפת אחת: מצלמות, אזעקה, תקשורת ובקרת כניסה",
          ],
          process: [
            "פגישת תכנון ואפיון מול היזם/הקבלן",
            "אפיון תשתית ומיקומי נקודות לפי התוכניות",
            "תיאום שוטף מול מנהל העבודה בשטח",
            "התקנה, חיווט והפעלה בזמן הנכון",
            "מסירה, בדיקת מערכות והדרכה",
          ],
          faqs: [
            {
              question: "מתי הכי נכון לשלב אתכם בפרויקט?",
              answer:
                "כבר בשלב התכנון או השלד. ככל שניכנס מוקדם יותר, נחסוך שבירות קירות, כבלים גלויים ועלויות כפולות בהמשך — והמערכת תיבנה מדויק מההתחלה.",
            },
            {
              question: "אתם עובדים מול הקבלן ומנהל העבודה שלנו?",
              answer:
                "כן. מנהל הפרויקטים שלנו מתאם ישירות מול הקבלן ומנהל העבודה, כך שהתשתית מוכנה בדיוק בזמן ובלי לעכב את לוח הזמנים של הבנייה.",
            },
          ],
          flagship: !0,
        },
        {
          slug: "cctv",
          title: "התקנת מצלמות אבטחה",
          tagline: "רואים הכול, מכל מקום, בכל רגע.",
          description:
            "מערכות מצלמות HD ו-IP מהמתקדמות בעולם לבית ולעסק, עם צפייה חיה ומוקלטת ישירות מהנייד. אנחנו מתכננים כיסוי מדויק ללא 'שטחים מתים', בוחרים את הציוד הנכון לתקציב שלכם ומתקינים בצורה נקייה ואמינה.",
          icon: "cctv",
          audience: "בעלי בתים, עסקים, בנייני מגורים ואתרי בנייה.",
          highlights: [
            "מצלמות IP/HD ברזולוציה גבוהה, ראייה ביום ובלילה",
            "צפייה חיה והקלטה מהאפליקציה בנייד, מכל מקום",
            "תכנון כיסוי מדויק ללא נקודות עיוורות",
            "התראות חכמות על תנועה וזיהוי אירועים",
          ],
          process: [
            "סיור ואפיון מיקומי מצלמות",
            "הצעה שקופה עם מספר מצלמות וסוג ציוד",
            "התקנה נקייה וחיווט מוסתר",
            "הגדרת אפליקציה והדרכה",
          ],
          faqs: [
            {
              question: "מאיזה מרחק אפשר לצפות במצלמות?",
              answer:
                "מכל מקום בעולם עם חיבור לאינטרנט, דרך אפליקציה ייעודית בנייד — צפייה חיה וגם בהקלטות.",
            },
            {
              question: "כמה זמן נשמרות ההקלטות?",
              answer:
                "בהתאם לנפח האחסון שנבחר — בדרך כלל שבועות. נתאים את הכונן בדיוק לצרכים ולתקציב שלכם.",
            },
          ],
        },
        {
          slug: "alarm-systems",
          title: "מערכות אזעקה ומיגון",
          tagline: "הגנה שקטה שתמיד עֵרה.",
          description:
            "מערכות אזעקה חוטיות ואלחוטיות עם גילוי פריצה, חיישנים והתראות מיידיות לנייד. אנחנו משלבים גלאים בחוכמה לפי מבנה הנכס והסביבה, כדי שתקבלו הגנה אמיתית בלי התראות שווא — ושקט נפשי אמיתי.",
          icon: "alarm-systems",
          audience: "בתים, דירות, עסקים ומחסנים.",
          highlights: [
            "גלאי תנועה, מגנטים וגלאי שבירת זכוכית",
            "מערכת אלחוטית עם גיבוי סוללה מלא",
            "התראות מיידיות לנייד ולמוקד",
            "שילוב חלק עם מצלמות ובקרת כניסה",
          ],
          process: [
            "אפיון נקודות תורפה בנכס",
            "בחירת גלאים ומערכת מתאימה",
            "התקנה ותכנות המערכת",
            "בדיקה, הדרכה ומסירה",
          ],
          faqs: [
            {
              question: "חוטי או אלחוטי — מה עדיף?",
              answer:
                "תלוי בשלב ובמבנה. באתר בנייה נעדיף חוטי; בנכס קיים, אלחוטי חוסך שבירות. נמליץ בכנות לפי המצב שלכם.",
            },
            {
              question: "מה קורה בהפסקת חשמל?",
              answer: "המערכת כוללת גיבוי סוללה וממשיכה לפעול ולהתריע גם ללא חשמל.",
            },
          ],
        },
        {
          slug: "intercom",
          title: "אינטרקום ומערכות תקשורת",
          tagline: "לראות מי בדלת — עוד לפני שפותחים.",
          description:
            "אינטרקום טלפוני ווידאו לבתים ולבניינים, עם פתיחת שער מרחוק ואיכות תמונה וקול גבוהה. פתרון נוח ובטוח לכניסה מוגנת, כולל מענה מהנייד גם כשאתם לא בבית.",
          icon: "intercom",
          audience: "בתים פרטיים, בנייני מגורים וועדי בית.",
          highlights: [
            "אינטרקום וידאו בצבע ברזולוציה גבוהה",
            "פתיחת שער ודלת מרחוק בלחיצה",
            "מענה מהנייד גם מחוץ לבית",
            "פתרונות לבניינים מרובי דיירים וכניסות",
          ],
          faqs: [
            {
              question: "אפשר לענות לאינטרקום מהנייד?",
              answer: "כן, מערכות מתקדמות מאפשרות מענה ופתיחת שער ישירות מהאפליקציה, מכל מקום.",
            },
            {
              question: "האם זה מתאים לבניין משותף?",
              answer:
                "בהחלט. אנחנו מתקינים פתרונות אינטרקום לבניינים מרובי כניסות ודיירים, בתיאום עם ועד הבית.",
            },
          ],
        },
        {
          slug: "access-control",
          title: "בקרת כניסה",
          tagline: "שליטה מלאה על מי נכנס ומתי.",
          description:
            "מערכות בקרת כניסה לעסקים ולבניינים — קוראי כרטיס וקרבה, מקלדות קוד, מנעולים אלקטרוניים ותיעוד כניסות מלא. אבטחה מדויקת עם ניהול הרשאות פשוט, בלי צורך להחליף מנעולים לעולם.",
          icon: "access-control",
          audience: "עסקים, משרדים, בנייני מגורים ומבני ציבור.",
          highlights: [
            "קוראי כרטיס/צמיד קרבה ומקלדות קוד",
            "ניהול הרשאות לפי אדם, יום ושעה",
            "תיעוד כניסות ויציאות מלא",
            "שילוב עם אזעקה ומצלמות",
          ],
          faqs: [
            {
              question: "אפשר להגביל כניסה לפי שעות?",
              answer: "כן. אפשר להגדיר הרשאות מדויקות לכל משתמש, כולל ימים ושעות ואזורים מותרים.",
            },
            {
              question: "מה קורה אם עובד עוזב?",
              answer:
                "מבטלים את ההרשאה שלו בלחיצה אחת — בלי צורך להחליף מנעולים או לחלק מפתחות מחדש.",
            },
          ],
        },
        {
          slug: "infrastructure",
          title: "תשתיות מתח נמוך ותקשורת",
          tagline: "הבסיס האמין שכל מערכת חכמה נשענת עליו.",
          description:
            "תכנון והתקנה של תשתיות רשת, כבילה ותקשורת מחשוב — עבודה נקייה ומסודרת לפי תקן, שמבטיחה ביצועים יציבים לאורך שנים ומאפשרת להרחיב את המערכת בקלות בעתיד.",
          icon: "infrastructure",
          audience: "פרויקטי בנייה, עסקים ובתים חכמים.",
          highlights: [
            "תכנון וכבילת רשת מובנית",
            "ארונות תקשורת מסודרים לפי תקן",
            "תשתית מוכנה למצלמות, בקרה ובית חכם",
            "עבודה נקייה שמסתתרת בקירות",
          ],
          faqs: [
            {
              question: "למה חשוב לתכנן תשתית מראש?",
              answer:
                "תשתית נכונה מראש חוסכת שבירת קירות ועלויות כפולות, ומאפשרת להרחיב את המערכת בקלות בעתיד — בלי בלגן.",
            },
            {
              question: "אתם עובדים לפי תקן?",
              answer: "כן, כל עבודות התשתית מבוצעות לפי תקן ועם בקרת איכות בכל שלב.",
            },
          ],
        },
      ];
    },
    1535: function (e, i, s) {
      "use strict";
      s.d(i, {
        qy: function () {
          return f;
        },
        Ey: function () {
          return u;
        },
        uw: function () {
          return h;
        },
        Ah: function () {
          return d;
        },
      });
      var n,
        t,
        a,
        r,
        l,
        o = JSON.parse(
          '{"_comment":"Normalized per-site manifest. SYNCED FROM THE HUB: \'Israeli services sites\'/roster/sites/visionsecurity.json. Edit there (the canonical roster) and sync here. Conforms to @ishub/site-kit SiteManifest.","domain":"visionsecurity.co.il","url":"https://visionsecurity.co.il","brandName":"וויז\'ן סקיוריטי","brandNameEn":"Vision Security","legalName":"וויז\'ן סקיוריטי","locale":"he-IL","dir":"rtl","foundedYear":2014,"tagline":null,"shortPitch":null,"contact":{"phoneDisplay":"055-6601006","phoneE164":"+972556601006","whatsappE164":"+972556601006","email":"info@visionsecurity.co.il","formAccessKey":"45de72ca-b24b-4724-9564-3681f1872037","phoneOverride":false},"brand":{"themeColor":"#0A2540","primary":"#0A2540","secondary":"#1D75BD","accent":"#06B6D4","fontHeading":"Rubik","fontBody":"Heebo"},"schema":{"type":"SecuritySystemInstaller","priceRange":"₪₪","areaServed":"מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום","openingHours":[{"days":["Su","Mo","Tu","We","Th"],"opens":"08:00","closes":"18:00"},{"days":["Fr"],"opens":"08:00","closes":"13:00"}],"sameAs":[]},"analytics":{"gtmId":"GTM-KWGGH438","googleSiteVerification":"PMpmAyHLAucuVxiQj1ozmTA8DJZLM7gWhUr3ShQyjqI"},"images":{"mediaHost":"imgquarry.com","defaultQuality":80,"og":{"key":"visionsecurity/og.jpg","sha256":"cd837aede85b8d0a4e4531a961796c3250559e08b7491bda26ae18e79509863c","alt":"Vision Security - share card","altHe":"וויז\'ן סקיוריטי","width":1200,"height":630,"bytes":32705,"kind":"raster","focal":null,"legacySrc":null},"badges":[],"gallery":null}}',
        ),
        c = s(9300);
      let u = {
        name: null !== (n = o.brandName) && void 0 !== n ? n : "",
        nameEn: null !== (t = o.brandNameEn) && void 0 !== t ? t : "",
        legalName: null !== (a = o.legalName) && void 0 !== a ? a : "",
        url: o.url,
        locale: o.locale,
        languageCode: "he",
        dir: o.dir,
        founded: null !== (r = o.foundedYear) && void 0 !== r ? r : 0,
        phone: o.contact.phoneDisplay,
        phoneDigits: o.contact.phoneDisplay.replace(/\D/g, ""),
        phoneE164: o.contact.phoneE164,
        whatsappNumber: o.contact.whatsappE164.replace(/\D/g, ""),
        email: o.contact.email,
        formAccessKey: null !== (l = o.contact.formAccessKey) && void 0 !== l ? l : null,
        serviceAreas: ["מרכז הארץ", "גוש דן", "השרון", "שירות ארצי בתיאום"],
        coverageLine: "מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום",
        hours: { weekdays: "א׳–ה׳ 08:00–18:00", friday: "ו׳ 08:00–13:00" },
        social: {
          facebook: "",
          instagram: "",
          googleReviews:
            "https://www.google.com/search?q=%D7%95%D7%95%D7%99%D7%96%D7%9F+%D7%A1%D7%A7%D7%99%D7%95%D7%A8%D7%99%D7%98%D7%99",
        },
      };
      function d() {
        let e =
          arguments.length > 0 && void 0 !== arguments[0]
            ? arguments[0]
            : "שלום, אשמח לקבל הצעת מחיר למערכות אבטחה";
        return (0, c.jL)(o, e);
      }
      let h = "tel:".concat(u.phoneDigits),
        f = [
          { href: "/", label: "בית" },
          { href: "/services", label: "שירותים", hasDropdown: !0 },
          { href: "/construction", label: "ליווי בבנייה" },
          { href: "/service-areas", label: "אזורי שירות" },
          { href: "/about", label: "אודות" },
          { href: "/projects", label: "פרויקטים" },
          { href: "/contact", label: "צור קשר" },
        ];
    },
    4508: function (e, i, s) {
      "use strict";
      s.d(i, {
        cn: function () {
          return a;
        },
      });
      var n = s(1994),
        t = s(3335);
      function a() {
        for (var e = arguments.length, i = Array(e), s = 0; s < e; s++) i[s] = arguments[s];
        return (0, t.m6)((0, n.W)(i));
      }
    },
    7960: function () {},
    5081: function (e) {
      e.exports = {
        style: { fontFamily: "'__Heebo_152d43', '__Heebo_Fallback_152d43'", fontStyle: "normal" },
        className: "__className_152d43",
        variable: "__variable_152d43",
      };
    },
    9857: function (e) {
      e.exports = {
        style: { fontFamily: "'__Rubik_df13f9', '__Rubik_Fallback_df13f9'", fontStyle: "normal" },
        className: "__className_df13f9",
        variable: "__variable_df13f9",
      };
    },
  },
  function (e) {
    (e.O(0, [412, 972, 320, 971, 117, 744], function () {
      return e((e.s = 240));
    }),
      (_N_E = e.O()));
  },
]);
