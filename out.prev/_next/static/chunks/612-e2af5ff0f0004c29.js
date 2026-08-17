"use strict";
(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [612],
  {
    878: function (e, t, a) {
      a.d(t, {
        LeadForm: function () {
          return v;
        },
      });
      var n,
        i,
        s = a(7437),
        r = a(2265),
        l = a(9376),
        o = a(9322),
        c = a(3041),
        d = a(2718),
        u = a(1817),
        m = a(4743),
        h = a(4150),
        p = a(1535);
      let f = /^(?:\+972|0)(?:[23489]|5\d|7\d)\d{7}$/;
      var g = a(4508),
        x = a(9305);
      let b =
          null !==
            (i =
              null !== (n = p.Ey.formAccessKey) && void 0 !== n
                ? n
                : "45de72ca-b24b-4724-9564-3681f1872037") && void 0 !== i
            ? i
            : "",
        y = "/contact/thank-you/";
      function v(e) {
        let { compact: t = !1 } = e,
          a = (0, l.useRouter)(),
          [n, i] = (0, r.useState)("idle"),
          [v, j] = (0, r.useState)({}),
          [w, N] = (0, r.useState)(null);
        async function D(e) {
          var t, n, s, r, l, o, c, d, u;
          (e.preventDefault(), N(null));
          let m = new FormData(e.currentTarget);
          if (null === (t = m.get("bot_trap")) || void 0 === t ? void 0 : t.trim()) {
            a.push(y);
            return;
          }
          let h =
              null !== (o = null === (n = m.get("name")) || void 0 === n ? void 0 : n.trim()) &&
              void 0 !== o
                ? o
                : "",
            g =
              null !== (c = null === (s = m.get("phone")) || void 0 === s ? void 0 : s.trim()) &&
              void 0 !== c
                ? c
                : "",
            v =
              null !== (d = null === (r = m.get("service")) || void 0 === r ? void 0 : r.trim()) &&
              void 0 !== d
                ? d
                : "",
            w =
              null !== (u = null === (l = m.get("message")) || void 0 === l ? void 0 : l.trim()) &&
              void 0 !== u
                ? u
                : "",
            D = {};
          if (
            (h.length < 2 && (D.name = "נא להזין שם מלא"),
            !(function (e) {
              let t = e.replace(/[\s\-.]/g, "");
              return f.test(t);
            })(g) &&
              (D.phone = "נא להזין מספר טלפון ישראלי תקין — נייד או קווי (למשל 050-1234567)"),
            j(D),
            Object.keys(D).length > 0)
          ) {
            i("error");
            return;
          }
          i("submitting");
          try {
            if (!b) {
              (i("error"), N("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:"));
              return;
            }
            let e = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({
                  access_key: b,
                  subject: "פנייה חדשה מהאתר — ".concat(h),
                  from_name: p.Ey.name,
                  name: h,
                  phone: g,
                  service: v || "לא צוין",
                  message: w || "—",
                }),
              }),
              t = await e.json();
            e.ok && t.success
              ? ((0, x.L9)("lead_submit", { form: "lead" }), a.push(y))
              : (i("error"), N("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:"));
          } catch (e) {
            (i("error"), N("אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:"));
          }
        }
        let q =
          "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-start text-sm text-primary placeholder:text-slate-400 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/30";
        return (0, s.jsxs)("form", {
          onSubmit: D,
          noValidate: !0,
          "aria-label": "טופס יצירת קשר וקבלת הצעת מחיר",
          className:
            "flex flex-col gap-4 rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8",
          children: [
            !t &&
              (0, s.jsxs)("div", {
                className: "text-center",
                children: [
                  (0, s.jsx)("h3", {
                    className: "font-heading text-2xl font-bold text-primary",
                    children: "קבלו הצעת מחיר",
                  }),
                  (0, s.jsx)("p", {
                    className: "mt-1 text-sm text-slate-600",
                    children: "השאירו פרטים ונחזור אליכם עם פתרון מותאם — בלי התחייבות.",
                  }),
                ],
              }),
            (0, s.jsxs)("div", {
              className: "flex flex-col gap-1",
              children: [
                (0, s.jsx)("label", {
                  htmlFor: "lead-name",
                  className: "text-sm font-medium text-primary",
                  children: "שם מלא",
                }),
                (0, s.jsx)("input", {
                  id: "lead-name",
                  name: "name",
                  type: "text",
                  autoComplete: "name",
                  required: !0,
                  "aria-invalid": !!v.name,
                  "aria-describedby": v.name ? "lead-name-error" : void 0,
                  className: (0, g.cn)(q, v.name && "border-red-400 focus:ring-red-300"),
                  placeholder: "ישראל ישראלי",
                }),
                v.name &&
                  (0, s.jsx)("p", {
                    id: "lead-name-error",
                    className: "text-xs text-red-600",
                    role: "alert",
                    children: v.name,
                  }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "flex flex-col gap-1",
              children: [
                (0, s.jsx)("label", {
                  htmlFor: "lead-phone",
                  className: "text-sm font-medium text-primary",
                  children: "טלפון (נייד או קווי)",
                }),
                (0, s.jsx)("input", {
                  id: "lead-phone",
                  name: "phone",
                  type: "tel",
                  inputMode: "tel",
                  autoComplete: "tel",
                  dir: "ltr",
                  required: !0,
                  "aria-invalid": !!v.phone,
                  "aria-describedby": v.phone ? "lead-phone-error" : void 0,
                  className: (0, g.cn)(q, v.phone && "border-red-400 focus:ring-red-300"),
                  placeholder: "050-1234567",
                }),
                v.phone &&
                  (0, s.jsx)("p", {
                    id: "lead-phone-error",
                    className: "text-xs text-red-600",
                    role: "alert",
                    children: v.phone,
                  }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "flex flex-col gap-1",
              children: [
                (0, s.jsx)("label", {
                  htmlFor: "lead-service",
                  className: "text-sm font-medium text-primary",
                  children: "סוג השירות",
                }),
                (0, s.jsxs)("select", {
                  id: "lead-service",
                  name: "service",
                  defaultValue: "",
                  className: q,
                  children: [
                    (0, s.jsx)("option", { value: "", disabled: !0, children: "בחרו שירות" }),
                    h.uZ.map((e) =>
                      (0, s.jsx)("option", { value: e.title, children: e.title }, e.slug),
                    ),
                    (0, s.jsx)("option", { value: "אחר", children: "אחר / לא בטוח/ה" }),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "flex flex-col gap-1",
              children: [
                (0, s.jsx)("label", {
                  htmlFor: "lead-message",
                  className: "text-sm font-medium text-primary",
                  children: "הודעה (אופציונלי)",
                }),
                (0, s.jsx)("textarea", {
                  id: "lead-message",
                  name: "message",
                  rows: t ? 2 : 4,
                  className: (0, g.cn)(q, "resize-y"),
                  placeholder: "ספרו לנו בקצרה מה אתם צריכים...",
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              "aria-hidden": "true",
              className: "pointer-events-none absolute -z-10 h-0 w-0 overflow-hidden opacity-0",
              children: [
                (0, s.jsx)("label", { htmlFor: "bot_trap", children: "אל תמלאו שדה זה" }),
                (0, s.jsx)("input", {
                  id: "bot_trap",
                  name: "bot_trap",
                  type: "text",
                  tabIndex: -1,
                  autoComplete: "off",
                }),
              ],
            }),
            w &&
              (0, s.jsxs)("div", {
                className: "rounded-lg bg-red-50 px-4 py-3",
                role: "alert",
                children: [
                  (0, s.jsxs)("p", {
                    className: "flex items-center gap-2 text-sm text-red-700",
                    children: [
                      (0, s.jsx)(o.Z, { className: "h-5 w-5 shrink-0", "aria-hidden": "true" }),
                      w,
                    ],
                  }),
                  (0, s.jsxs)("div", {
                    className: "mt-3 flex flex-wrap gap-3",
                    children: [
                      (0, s.jsxs)("a", {
                        href: p.uw,
                        "data-cta": "form-error-call",
                        className:
                          "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white",
                        children: [
                          (0, s.jsx)(c.Z, { className: "h-4 w-4", "aria-hidden": "true" }),
                          "חייגו ",
                          (0, s.jsx)("span", { dir: "ltr", children: p.Ey.phone }),
                        ],
                      }),
                      (0, s.jsxs)("a", {
                        href: (0, p.Ah)("שלום, ניסיתי להשאיר פרטים באתר ואשמח שתחזרו אליי"),
                        "data-cta": "form-error-whatsapp",
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className:
                          "inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-primary",
                        children: [
                          (0, s.jsx)(d.Z, { className: "h-4 w-4", "aria-hidden": "true" }),
                          "וואטסאפ מהיר",
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            (0, s.jsx)("button", {
              type: "submit",
              disabled: "submitting" === n,
              className:
                "mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-base font-bold text-primary transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-70",
              children:
                "submitting" === n
                  ? (0, s.jsxs)(s.Fragment, {
                      children: [
                        (0, s.jsx)(u.Z, {
                          className: "h-5 w-5 animate-spin",
                          "aria-hidden": "true",
                        }),
                        "שולח...",
                      ],
                    })
                  : (0, s.jsxs)(s.Fragment, {
                      children: [
                        (0, s.jsx)(m.Z, { className: "h-5 w-5", "aria-hidden": "true" }),
                        "שליחה וקבלת הצעת מחיר",
                      ],
                    }),
            }),
            (0, s.jsx)("p", {
              className: "text-center text-xs text-slate-500",
              children: "הפרטים שלכם נשמרים אצלנו בלבד ומשמשים ליצירת קשר בנוגע לפנייה.",
            }),
          ],
        });
      }
    },
    978: function (e, t, a) {
      (a.r(t),
        a.d(t, {
          Reveal: function () {
            return r;
          },
        }));
      var n = a(7437),
        i = a(2345),
        s = a(7517);
      function r(e) {
        let { children: t, delay: a = 0, className: r } = e,
          l = (0, i.J)();
        return (0, n.jsx)(s.E.div, {
          className: r,
          initial: "hidden",
          whileInView: "visible",
          viewport: { once: !0, margin: "-80px" },
          transition: { duration: 0.5, delay: a, ease: "easeOut" },
          variants: { hidden: { opacity: 0, y: l ? 0 : 24 }, visible: { opacity: 1, y: 0 } },
          children: t,
        });
      }
    },
    4150: function (e, t, a) {
      a.d(t, {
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
    1535: function (e, t, a) {
      a.d(t, {
        qy: function () {
          return h;
        },
        Ey: function () {
          return d;
        },
        uw: function () {
          return m;
        },
        Ah: function () {
          return u;
        },
      });
      var n,
        i,
        s,
        r,
        l,
        o = JSON.parse(
          '{"_comment":"Normalized per-site manifest. SYNCED FROM THE HUB: \'Israeli services sites\'/roster/sites/visionsecurity.json. Edit there (the canonical roster) and sync here. Conforms to @ishub/site-kit SiteManifest.","domain":"visionsecurity.co.il","url":"https://visionsecurity.co.il","brandName":"וויז\'ן סקיוריטי","brandNameEn":"Vision Security","legalName":"וויז\'ן סקיוריטי","locale":"he-IL","dir":"rtl","foundedYear":2014,"tagline":null,"shortPitch":null,"contact":{"phoneDisplay":"055-6601006","phoneE164":"+972556601006","whatsappE164":"+972556601006","email":"info@visionsecurity.co.il","formAccessKey":"45de72ca-b24b-4724-9564-3681f1872037","phoneOverride":false},"brand":{"themeColor":"#0A2540","primary":"#0A2540","secondary":"#1D75BD","accent":"#06B6D4","fontHeading":"Rubik","fontBody":"Heebo"},"schema":{"type":"SecuritySystemInstaller","priceRange":"₪₪","areaServed":"מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום","openingHours":[{"days":["Su","Mo","Tu","We","Th"],"opens":"08:00","closes":"18:00"},{"days":["Fr"],"opens":"08:00","closes":"13:00"}],"sameAs":[]},"analytics":{"gtmId":"GTM-KWGGH438","googleSiteVerification":"PMpmAyHLAucuVxiQj1ozmTA8DJZLM7gWhUr3ShQyjqI"},"images":{"mediaHost":"imgquarry.com","defaultQuality":80,"og":{"key":"visionsecurity/og.jpg","sha256":"cd837aede85b8d0a4e4531a961796c3250559e08b7491bda26ae18e79509863c","alt":"Vision Security - share card","altHe":"וויז\'ן סקיוריטי","width":1200,"height":630,"bytes":32705,"kind":"raster","focal":null,"legacySrc":null},"badges":[],"gallery":null}}',
        ),
        c = a(9300);
      let d = {
        name: null !== (n = o.brandName) && void 0 !== n ? n : "",
        nameEn: null !== (i = o.brandNameEn) && void 0 !== i ? i : "",
        legalName: null !== (s = o.legalName) && void 0 !== s ? s : "",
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
      function u() {
        let e =
          arguments.length > 0 && void 0 !== arguments[0]
            ? arguments[0]
            : "שלום, אשמח לקבל הצעת מחיר למערכות אבטחה";
        return (0, c.jL)(o, e);
      }
      let m = "tel:".concat(d.phoneDigits),
        h = [
          { href: "/", label: "בית" },
          { href: "/services", label: "שירותים", hasDropdown: !0 },
          { href: "/construction", label: "ליווי בבנייה" },
          { href: "/service-areas", label: "אזורי שירות" },
          { href: "/about", label: "אודות" },
          { href: "/projects", label: "פרויקטים" },
          { href: "/contact", label: "צור קשר" },
        ];
    },
    4508: function (e, t, a) {
      a.d(t, {
        cn: function () {
          return s;
        },
      });
      var n = a(1994),
        i = a(3335);
      function s() {
        for (var e = arguments.length, t = Array(e), a = 0; a < e; a++) t[a] = arguments[a];
        return (0, i.m6)((0, n.W)(t));
      }
    },
  },
]);
