import type { ReactNode } from "react";

/**
 * EmailOff — opts its children out of Cloudflare's "Email Address Obfuscation".
 *
 * Scrape Shield rewrites every address it finds in the served HTML: a `mailto:` anchor becomes
 * `/cdn-cgi/l/email-protection#<hex>` — a URL that returns **404** to crawlers and to any visitor
 * without JS — and the visible address is replaced with the English placeholder
 * "[email protected]" mid-Hebrew-sentence.
 *
 * visionsecurity.co.il does not currently suffer this even though the zone is proxied and the
 * address appears on all 30 pages, for one reason only: the site is served by a Cloudflare
 * **Worker**, and Worker responses bypass Scrape Shield. That immunity is incidental. Moving the
 * site to any normal origin — which the repo's own DEPLOYMENT.md used to describe — would break
 * every page at once. These markers make the pages correct regardless of how they are served.
 *
 * The markers have to be genuine HTML comments in the emitted output and JSX comments are
 * compile-time only, so each is written via dangerouslySetInnerHTML (a build-time constant string,
 * never user input). The carrier span is `display: contents` so it generates no box of its own and
 * cannot add a stray item to a flex or grid parent — the wrapped markup is emitted unchanged.
 */

function Marker({ html }: { html: string }) {
  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function EmailOff({ children }: { children: ReactNode }) {
  return (
    <>
      <Marker html="<!--email_off-->" />
      {children}
      <Marker html="<!--email_on-->" />
    </>
  );
}
