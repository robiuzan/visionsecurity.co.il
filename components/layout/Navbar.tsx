"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Phone, ShieldCheck, X } from "lucide-react";
import { NAV_LINKS, SITE, TEL_HREF } from "@/lib/site";
import { services } from "@/data/services";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-primary text-white transition-shadow",
        scrolled ? "shadow-lg" : "border-b border-white/10",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4 lg:h-20">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          aria-label={`${SITE.name} — לדף הבית`}
        >
          <ShieldCheck className="h-8 w-8 text-accent" aria-hidden="true" />
          <span className="font-heading text-lg font-bold sm:text-xl">{SITE.name}</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="ניווט ראשי">
          {NAV_LINKS.map((link) =>
            "hasDropdown" in link && link.hasDropdown ? (
              <div key={link.href} className="group relative">
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
                    isActive(link.href) && "text-accent",
                  )}
                >
                  {link.label}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </Link>
                {/* Dropdown (opens on hover + keyboard focus) */}
                <div className="invisible absolute start-0 top-full z-10 w-72 translate-y-1 rounded-card bg-white p-2 text-primary opacity-0 shadow-xl ring-1 ring-slate-200 transition-all group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {services.map((service) => (
                    <Link
                      key={service.slug}
                      href={`/services/${service.slug}`}
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                    >
                      {service.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
                  isActive(link.href) && "text-accent",
                )}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        {/* Click-to-call (desktop) */}
        <a
          href={TEL_HREF}
          data-cta="header-call"
          className="hidden items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-primary transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none lg:inline-flex"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span dir="ltr">{SITE.phone}</span>
        </a>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-white focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "סגירת התפריט" : "פתיחת התפריט"}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </Container>

      {/* Mobile menu. It exists only while open, so it always carries data-live-block: the
          seasonal card (public/assets/live.js) never opens over it. */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-white/10 bg-primary lg:hidden"
          data-live-block=""
        >
          <Container className="flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-3 text-base font-medium hover:bg-white/10"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-1 grid grid-cols-1 gap-1 border-t border-white/10 pt-3">
              {services.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="rounded-lg px-6 py-2 text-sm text-white/80 hover:bg-white/10"
                >
                  {service.title}
                </Link>
              ))}
            </div>
            <a
              href={TEL_HREF}
              data-cta="header-call"
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-base font-bold text-primary"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              <span dir="ltr">{SITE.phone}</span>
            </a>
          </Container>
        </div>
      )}
    </header>
  );
}
