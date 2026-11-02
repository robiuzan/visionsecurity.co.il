import type { Metadata } from "next";
import Link from "next/link";
import notice from "@/content/images/notice.json";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { imagesFor, pageLinkFor, type PlacedImage } from "@/lib/images";
import { services } from "@/data/services";
import { galleryCopy, galleryRows } from "@/data/gallery";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";
import { Figure } from "@/components/images/Figure";

const ROUTE = "/gallery/";

export const metadata: Metadata = buildMetadata({
  title: galleryCopy.metaTitle,
  description: notice.galleryDescription,
  path: "/gallery",
});

/**
 * Where a tile links: the page it was made for, or the service it shows. The kit's pageLinkFor
 * knows the list routes; "/" and "/construction/" are static, so those tiles link by service.
 */
function linkFor(image: PlacedImage): { href: string; label: string } | null {
  const known = pageLinkFor(image);
  if (known) return known;
  if (image.service === "construction-guidance" || image.route === "/construction/")
    return { href: "/construction/", label: "ליווי פרויקטים ואבטחה בבנייה" };
  const service = services.find((s) => s.slug === image.service);
  return service ? { href: `/services/${service.slug}/`, label: service.title } : null;
}

/**
 * The home of the site-wide image disclosure (CLAUDE.md §15). Every image is a rendering, so the
 * note says so plainly. No ImageObject on purpose: renderings are never evidence, and the images
 * gate fails the build if one reaches the structured data.
 */
export default function GalleryPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "גלריה", path: "/gallery" },
  ];
  const tiles = imagesFor(ROUTE, "generated");
  const rows = galleryRows
    .map((row) => ({ ...row, images: tiles.filter((t) => row.ids.includes(t.id)) }))
    .filter((row) => row.images.length > 0);
  const firstId = rows[0]?.images[0]?.id;

  return (
    <>
      <PageHeader
        title={galleryCopy.title}
        subtitle={galleryCopy.subtitle}
        breadcrumbs={breadcrumbs}
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <p className="mx-auto max-w-2xl text-center text-lg leading-relaxed text-slate-600">
            {notice.galleryIntro}
          </p>
          {/* The disclosure — verbatim from content/images/notice.json (the gate compares it). */}
          <p
            data-images-notice="gallery"
            className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-slate-500"
          >
            {notice.gallery}
          </p>

          {rows.length > 0 && (
            <h2 className="mt-14 text-center font-heading text-2xl font-bold text-primary sm:text-3xl">
              {notice.generatedTitle}
            </h2>
          )}

          {rows.map((row) => (
            <div key={row.id} id={row.id} className="mt-14 scroll-mt-32">
              <h3 className="font-heading text-xl font-bold text-primary sm:text-2xl">
                {row.title}
              </h3>
              {row.intro && <p className="mt-2 text-slate-600">{row.intro}</p>}
              <ul
                className={cn("mt-6 grid gap-8 sm:grid-cols-2", row.cols === 3 && "lg:grid-cols-3")}
              >
                {row.images.map((image) => {
                  const link = linkFor(image);
                  return (
                    <li key={image.id}>
                      <Figure
                        image={image}
                        thumbnail
                        priority={image.id === firstId}
                        captionExtra={
                          link ? (
                            <Link
                              href={link.href}
                              className="font-semibold text-secondary underline underline-offset-2"
                            >
                              {link.label}
                            </Link>
                          ) : undefined
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <p className="mx-auto mt-14 max-w-2xl text-center text-slate-600">{notice.galleryCta}</p>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
