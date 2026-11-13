import { CheckCircle2 } from "lucide-react";
import { TRUST_FACTS, type TrustFactKey } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The strip's default facts, most decisive first; a long list would push the page down on phones. */
const DEFAULT_KEYS: readonly TrustFactKey[] = ["emergency", "warranty", "insured", "survey"];

/**
 * The confirmed trust facts as a compact list, for a dark header band. No heading on purpose: the
 * answer-block check (scripts/answer-block-check.mjs) reads the first question-form <h2>, and this
 * strip sits above it.
 *
 * `excludeOwner` drops the line that names the owner — required beside a page image that shows a
 * person (CLAUDE.md §15 D19).
 */
export function TrustStrip({
  keys = DEFAULT_KEYS,
  excludeOwner = false,
  className,
}: {
  keys?: readonly TrustFactKey[];
  excludeOwner?: boolean;
  className?: string;
}) {
  const facts = keys
    .map((key) => TRUST_FACTS.find((fact) => fact.key === key))
    .filter((fact): fact is (typeof TRUST_FACTS)[number] => fact !== undefined)
    .filter((fact) => !(excludeOwner && fact.namesOwner));
  return (
    <ul
      aria-label="למה לבחור בנו"
      className={cn(
        "flex flex-col flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300 sm:flex-row",
        className,
      )}
    >
      {facts.map((fact) => (
        <li key={fact.key} className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          {fact.text}
        </li>
      ))}
    </ul>
  );
}
