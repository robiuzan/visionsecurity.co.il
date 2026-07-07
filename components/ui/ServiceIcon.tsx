import { Cctv, HardHat, KeyRound, Network, ShieldAlert, DoorOpen, Shield } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  "construction-guidance": HardHat,
  cctv: Cctv,
  "alarm-systems": ShieldAlert,
  intercom: DoorOpen,
  "access-control": KeyRound,
  infrastructure: Network,
};

export function ServiceIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Shield;
  return <Icon className={cn("h-7 w-7", className)} aria-hidden="true" />;
}
