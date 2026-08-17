/**
 * Lead-form validation — the single source of truth. LeadForm imports from
 * here; do not re-declare a phone regex in a component (a fix applied to a
 * second copy is a silent no-op — that already happened once).
 */

/**
 * Israeli phone in any customer-typed form:
 *   mobile        05X-XXXXXXX
 *   landline      02/03/04/08/09-XXXXXXX
 *   VoIP          07X-XXXXXXX
 *   international +972 variants of all of the above
 *
 * The flagship service targets יזמים and קבלנים, who routinely submit office
 * landlines — a mobile-only pattern rejects the highest-value leads.
 */
const ISRAELI_PHONE = /^(?:\+972|0)(?:[23489]|5\d|7\d)\d{7}$/;

/** Validate after stripping spaces, hyphens and dots (all common when typing a number). */
export function isValidIsraeliPhone(raw: string): boolean {
  const normalized = raw.replace(/[\s\-.]/g, "");
  return ISRAELI_PHONE.test(normalized);
}
