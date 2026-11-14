import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import type { Service } from "@/lib/types";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { cn, serviceHref } from "@/lib/utils";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={serviceHref(service)}
      className={cn(
        "group relative flex flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200 transition-all hover:-translate-y-1 hover:shadow-lg hover:ring-secondary/40 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden",
        service.flagship && "ring-accent/50",
      )}
    >
      {service.flagship && (
        <span className="absolute end-4 top-4 inline-flex items-center gap-1 rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-primary">
          <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
          שירות הדגל
        </span>
      )}

      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-accent transition-colors group-hover:bg-secondary group-hover:text-white">
        <ServiceIcon name={service.icon} />
      </span>

      <h3 className="mt-5 font-heading text-xl font-bold text-primary">{service.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{service.tagline}</p>

      <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-secondary">
        לפרטים נוספים
        <ArrowLeft
          className="h-4 w-4 transition-transform group-hover:-translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
