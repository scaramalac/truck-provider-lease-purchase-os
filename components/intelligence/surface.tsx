// Shared presentational helpers for intelligence surfacing — round-10.
// Pure projection rendering: formatting only, zero recomputation.
import { Pill } from '@/components/ui/primitives';
import type { ClassificationToneSpec } from '@/lib/intelligence/surfacing/classification-tone';

export function KindPill({ spec }: { spec: ClassificationToneSpec }) {
  return <Pill tone={spec.tone}>{spec.label}</Pill>;
}

/** integer cents → display dollars. Presentation formatting only. */
export function formatCents(cents: number | null): string {
  if (cents === null) return 'unattributable';
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100).toLocaleString('en-US')}.${String(abs % 100).padStart(2, '0')}`;
}

/** integer basis points → display percent with two decimals. */
export function formatBasisPoints(bp: number | null): string {
  if (bp === null) return 'unattributable';
  return `${(bp / 100).toFixed(2)}%`;
}

export function formatMs(ms: number | null): string {
  if (ms === null) return 'unattributable';
  const abs = Math.abs(ms);
  const hours = Math.floor(abs / 3600000);
  const minutes = Math.round((abs % 3600000) / 60000);
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
