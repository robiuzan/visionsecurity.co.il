import {
  Briefcase,
  Building2,
  Cctv,
  DoorOpen,
  HardHat,
  Home,
  KeyRound,
  Network,
  Shield,
  ShieldAlert,
  Store,
  Warehouse,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Icon keys for services (data/services.ts) and solutions (data/solutions.ts). */
const iconMap: Record<string, LucideIcon> = {
  // services
  "construction-guidance": HardHat,
  cctv: Cctv,
  "alarm-systems": ShieldAlert,
  intercom: DoorOpen,
  "access-control": KeyRound,
  infrastructure: Network,
  // solutions (property types)
  "private-home": Home,
  business: Store,
  "residential-building": Building2,
  office: Briefcase,
  "construction-site": HardHat,
  warehouse: Warehouse,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? Shield;
  return <Icon className={cn("h-7 w-7", className)} aria-hidden="true" />;
}
