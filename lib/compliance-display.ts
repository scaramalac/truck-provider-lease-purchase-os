// CO21-A species-1/2 repair: lazy-eval at render, no schema change.
// Affirmative compliance status must never render on expired authority — the stored
// status is management-recorded truth about the record, but the displayed truth about
// the underlying authority/insurance/certification depends on the current date.
// Verification age must be visible because a bare date outlives the meaning of verification.

const AFFIRMATIVE_COMPLIANCE_STATUSES: readonly string[] = ['verified'];

function utcToday(ref: Date): number {
  return Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate());
}

export function complianceExpired(expirationDate: string | null | undefined, now?: Date): boolean {
  if (!expirationDate) return false;
  const text = String(expirationDate).slice(0, 10);
  const exp = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(exp.getTime())) return false;
  // expiration_date is inclusive of its day: the record is expired only when the
  // expiration day has fully passed.
  return exp.getTime() < utcToday(now ?? new Date());
}

export function effectiveComplianceStatus(status: string, expirationDate: string | null | undefined, now?: Date): string {
  if (complianceExpired(expirationDate, now) && AFFIRMATIVE_COMPLIANCE_STATUSES.includes(status)) return 'expired';
  return status;
}

export function verificationAgeText(verifiedAt: string | null | undefined, now?: Date): string {
  if (!verifiedAt) return '—';
  const v = new Date(String(verifiedAt));
  if (Number.isNaN(v.getTime())) return String(verifiedAt).slice(0, 10);
  const ref = now ?? new Date();
  const days = Math.max(0, Math.floor((utcToday(ref) - utcToday(v)) / 86400000));
  const base = v.toISOString().slice(0, 10);
  if (days === 0) return `${base} (today)`;
  if (days === 1) return `${base} (1d ago)`;
  return `${base} (${days}d ago)`;
}
