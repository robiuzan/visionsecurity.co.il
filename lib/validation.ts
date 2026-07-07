import type { LeadPayload } from "@/lib/types";

/** Israeli phone: optional leading 0, area code, 7 digits — hyphens/spaces allowed. */
const ISRAELI_PHONE = /^0\d{1,2}-?\d{7}$/;

/**
 * Honeypot check (A11Y-SEC-AUDITOR: lead-form spam protection).
 * The `bot_trap` field is hidden from humans; if filled, treat as a bot.
 */
export function isHoneypotTripped(payload: Pick<LeadPayload, "bot_trap">): boolean {
  return Boolean(payload.bot_trap && payload.bot_trap.trim().length > 0);
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof LeadPayload, string>>;
}

/** Lightweight server-side validation for the lead form. */
export function validateLead(payload: LeadPayload): ValidationResult {
  const errors: ValidationResult["errors"] = {};

  if (!payload.name?.trim()) {
    errors.name = "required";
  }

  const normalizedPhone = (payload.phone ?? "").replace(/[\s]/g, "");
  if (!ISRAELI_PHONE.test(normalizedPhone)) {
    errors.phone = "invalid";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
