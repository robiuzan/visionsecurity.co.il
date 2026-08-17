(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [895],
  {
    8424: function (e, t, s) {
      (Promise.resolve().then(s.bind(s, 878)),
        Promise.resolve().then(s.bind(s, 8494)),
        Promise.resolve().then(s.bind(s, 978)),
        Promise.resolve().then(s.t.bind(s, 2972, 23)));
    },
    8494: function (e, t, s) {
      "use strict";
      s.d(t, {
        BeforeAfterSlider: function () {
          return l;
        },
      });
      var n = s(7437),
        a = s(2265);
      let r = (0, s(9205).Z)("MoveHorizontal", [
        ["path", { d: "m18 8 4 4-4 4", key: "1ak13k" }],
        ["path", { d: "M2 12h20", key: "9i4pu4" }],
        ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
      ]);
      function l(e) {
        let { beforeLabel: t, afterLabel: s } = e,
          [l, i] = (0, a.useState)(50);
        return (0, n.jsxs)("div", {
          className: "overflow-hidden rounded-card ring-1 ring-slate-200",
          children: [
            (0, n.jsxs)("div", {
              className: "relative aspect-[4/3] w-full select-none",
              children: [
                (0, n.jsx)("div", {
                  className:
                    "absolute inset-0 flex items-end bg-gradient-to-br from-secondary to-primary p-4",
                  children: (0, n.jsx)("span", {
                    className: "rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-primary",
                    children: s,
                  }),
                }),
                (0, n.jsx)("div", {
                  className:
                    "absolute inset-y-0 start-0 flex items-end overflow-hidden bg-gradient-to-br from-slate-400 to-slate-600 p-4",
                  style: { width: "".concat(l, "%") },
                  children: (0, n.jsx)("span", {
                    className:
                      "rounded-full bg-white/90 px-3 py-1 text-xs font-bold whitespace-nowrap text-slate-700",
                    children: t,
                  }),
                }),
                (0, n.jsx)("div", {
                  className: "pointer-events-none absolute inset-y-0 flex items-center",
                  style: { insetInlineStart: "".concat(l, "%"), transform: "translateX(-50%)" },
                  children: (0, n.jsx)("span", {
                    className:
                      "flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary shadow-lg",
                    children: (0, n.jsx)(r, { className: "h-5 w-5", "aria-hidden": "true" }),
                  }),
                }),
              ],
            }),
            (0, n.jsxs)("label", {
              className: "flex items-center gap-3 bg-white p-3",
              children: [
                (0, n.jsx)("span", {
                  className: "text-xs font-medium text-slate-500",
                  children: "גררו להשוואה",
                }),
                (0, n.jsx)("input", {
                  type: "range",
                  min: 0,
                  max: 100,
                  value: l,
                  dir: "ltr",
                  onChange: (e) => i(Number(e.target.value)),
                  className:
                    "h-2 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-secondary",
                  "aria-label": "השוואה בין ".concat(t, " ל").concat(s),
                }),
              ],
            }),
          ],
        });
      }
    },
  },
  function (e) {
    (e.O(0, [972, 320, 983, 612, 971, 117, 744], function () {
      return e((e.s = 8424));
    }),
      (_N_E = e.O()));
  },
]);
