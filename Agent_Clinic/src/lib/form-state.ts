// Shared helpers for the no-client-JS form pattern: server actions redirect
// back to the form page with query params that encode (a) per-field errors
// and (b) echoed submitted values so the user can retry without retyping.
// See specs/2026-12-20-mvp/requirements.md > Decisions: Form validation.

import type { ZodError } from "zod";

export type FormErrors = Record<string, string>;
export type FormValues = Record<string, string>;

export function readFormState(sp: Record<string, string | string[] | undefined>): {
  errors: FormErrors;
  values: FormValues;
} {
  const errors: FormErrors = {};
  const values: FormValues = {};
  for (const [key, raw] of Object.entries(sp)) {
    if (raw === undefined) continue;
    const str = Array.isArray(raw) ? raw[0] : raw;
    if (typeof str !== "string") continue;
    if (key.startsWith("err_")) errors[key.slice(4)] = str;
    else if (key.startsWith("val_")) values[key.slice(4)] = str;
  }
  return { errors, values };
}

export function buildFormErrorQuery(
  errors: Record<string, string>,
  values: Record<string, string | null | undefined> = {}
): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(errors)) p.set(`err_${k}`, v);
  for (const [k, v] of Object.entries(values)) {
    if (v !== null && v !== undefined && v !== "") p.set(`val_${k}`, v);
  }
  return p.toString();
}

export function errorsFromZod(error: ZodError): FormErrors {
  const out: FormErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in out)) out[field] = issue.message;
  }
  return out;
}
