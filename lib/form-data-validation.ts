/**
 * Shared FormData extraction/validation helpers for server actions.
 *
 * These helpers centralize input-validation semantics that were previously
 * duplicated per action module with subtly divergent behavior. The names
 * make the validation contract explicit at the call site; do not collapse
 * the two cents variants into one — they encode different domain rules:
 *
 * - requiredPositiveIntegerCents: the field must be present and strictly
 *   positive (escrow contributions/disbursements, where a zero or absent
 *   amount is a caller error).
 * - optionalNonnegativeIntegerCents: the field may be absent/empty, in
 *   which case the fallback applies; when present it must be a nonnegative
 *   integer (settlement charge inputs, where zero is a legitimate amount).
 */

export function requiredString(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? '').trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

export function optionalString(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? '').trim();
  return value || null;
}

export function requiredPositiveIntegerCents(formData: FormData, key: string) {
  const value = Number(String(formData.get(key) ?? '').trim());
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${key} must be positive integer cents`);
  return value;
}

export function optionalNonnegativeIntegerCents(formData: FormData, key: string, fallback = 0) {
  const raw = String(formData.get(key) ?? '').trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${key} must be nonnegative integer cents`);
  return value;
}
