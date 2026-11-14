"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Fade/slide-in on scroll into view.
 *
 * Was framer-motion until 2026-08-30: about 262 KB raw spread across the route chunks,
 * reaching nearly every route through this one component, to produce a fade and a 24px
 * rise. (It was never the largest chunk — that 168.8 KB chunk is react-dom, still there;
 * docs/performance-guidelines.md §6.) It was also the site's only framer-motion
 * consumer, so replacing it here removed the dependency outright.
 *
 * Two properties this version gets for free that the old one did not:
 *
 *  - **`prefers-reduced-motion` actually applies.** framer-motion animates via inline
 *    JS styles, which the global block in globals.css cannot reach; the old component
 *    had to call `useReducedMotion()` itself and remember to. A CSS transition is
 *    covered by that block with no cooperation needed.
 *  - **Content is never trapped invisible.** If JS fails or IntersectionObserver is
 *    missing, the element renders visible — see `visible` initial state below.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  /** Stagger, in seconds. Matches the old framer-motion prop. */
  delay?: number;
  className?: string;
  /**
   * The element to render. Inside an <ol>/<ul> pass "li" and put the item's classes here: a
   * <div> between the list and its items breaks the list semantics (WCAG 1.3.1 — axe `list`
   * and `listitem` flagged / and /construction/ until 2026-11-14).
   */
  as?: "div" | "li";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const setRef = (node: HTMLElement | null) => {
    ref.current = node;
  };
  // Start hidden ONLY once we know we can observe. Anything else renders visible, so a
  // JS failure degrades to plain content rather than a blank page.
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setVisible(true);
          observer.disconnect();
        }
      },
      // -80px matches the old framer-motion viewport margin, so the trigger point
      // is unchanged.
      { rootMargin: "0px 0px -80px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const reveal = visible ? "in" : "out";
  // Rounded to ms: `index * 0.05` produced `transition-delay:0.15000000000000002s`
  // in the shipped HTML.
  const style = delay ? { transitionDelay: `${Math.round(delay * 1000)}ms` } : undefined;

  if (as === "li") {
    return (
      <li ref={setRef} data-reveal={reveal} className={className} style={style}>
        {children}
      </li>
    );
  }
  return (
    <div ref={setRef} data-reveal={reveal} className={className} style={style}>
      {children}
    </div>
  );
}
