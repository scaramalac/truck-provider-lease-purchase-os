// G14 applicability derivation core — RT-G24V-01 repair component.
//
// Derives the immutable, hash-bound g14-applicability artifact from the
// canonical eg-meta.json bytes and the explicit per-EG effect-class canon.
// The artifact is DETERMINISTIC (no wallclock, no host state): anyone can
// re-derive from the same inputs and verify byte/hash equality — applicability
// is reproducible machine evidence, never caller improvisation.
//
// Synthetic certification machinery only; authorizes nothing.

import { createHash } from 'node:crypto';

export const DERIVATION_ALGORITHM = 'g14-applicability-derivation/v1' as const;

interface CanonEntry {
  id: string;
  effect: string;
  g14Classes: string[];
  rationale: string;
}

export function sha256HexBuffer(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

export function deriveG14Applicability(input: {
  egMetaBytes: Buffer;
  canonBytes: Buffer;
}): { artifact: Record<string, unknown>; errors: string[] } {
  const errors: string[] = [];
  let egMetaRaw: unknown;
  let canonRaw: unknown;
  try {
    egMetaRaw = JSON.parse(input.egMetaBytes.toString('utf8'));
  } catch {
    errors.push('eg-meta input is not parseable JSON');
  }
  try {
    canonRaw = JSON.parse(input.canonBytes.toString('utf8'));
  } catch {
    errors.push('canon input is not parseable JSON');
  }
  if (errors.length > 0) return { artifact: {}, errors };

  const egRecords = (Array.isArray(egMetaRaw) ? egMetaRaw : null) as
    | { id?: unknown; effect?: unknown }[]
    | null;
  if (!egRecords) {
    return { artifact: {}, errors: ['eg-meta input is not a JSON array of records'] };
  }
  const canon = canonRaw as {
    schema?: unknown;
    canonVersion?: unknown;
    knownClasses?: unknown;
    entries?: unknown;
  };
  if (canon.schema !== 'g14-effect-class-canon/v1') {
    errors.push('canon schema is not g14-effect-class-canon/v1');
  }
  if (typeof canon.canonVersion !== 'string' || canon.canonVersion.length === 0) {
    errors.push('canonVersion missing or empty');
  }
  if (!Array.isArray(canon.knownClasses) || canon.knownClasses.some((entry) => typeof entry !== 'string')) {
    errors.push('knownClasses missing or malformed');
  }
  if (!Array.isArray(canon.entries)) {
    errors.push('canon entries missing or not an array');
  }
  if (errors.length > 0) return { artifact: {}, errors };

  const knownClasses = new Set(canon.knownClasses as string[]);
  const entries = canon.entries as CanonEntry[];
  const canonById = new Map<string, CanonEntry>();
  for (const entry of entries) {
    if (typeof entry.id !== 'string' || typeof entry.effect !== 'string' || !Array.isArray(entry.g14Classes)) {
      errors.push(`canon entry malformed: ${JSON.stringify(entry).slice(0, 120)}`);
      continue;
    }
    if (canonById.has(entry.id)) {
      errors.push(`duplicate canon entry for ${entry.id}`);
    }
    canonById.set(entry.id, entry);
    for (const cls of entry.g14Classes) {
      if (!knownClasses.has(cls)) {
        errors.push(`canon entry ${entry.id} declares unknown class ${cls}`);
      }
    }
  }

  const perEgMapping: { id: string; effect: string; g14Classes: string[] }[] = [];
  const applicable: string[] = [];
  for (const record of egRecords) {
    if (typeof record.id !== 'string' || typeof record.effect !== 'string') {
      errors.push('eg-meta record missing id/effect strings');
      continue;
    }
    const canonEntry = canonById.get(record.id);
    if (!canonEntry) {
      errors.push(`eg-meta record ${record.id} has no canon entry — coverage incomplete, fail closed`);
      continue;
    }
    // Exact effect-string equality: the canon must describe the SAME bytes the
    // binding run consumes. Drift here means the canon is stale — fail closed.
    if (canonEntry.effect !== record.effect) {
      errors.push(
        `effect drift for ${record.id}: canon declares '${canonEntry.effect}' but eg-meta carries '${record.effect}' — stale canon, fail closed`
      );
      continue;
    }
    canonById.delete(record.id);
    perEgMapping.push({ id: record.id, effect: record.effect, g14Classes: [...canonEntry.g14Classes].sort() });
    if (canonEntry.g14Classes.length > 0) applicable.push(record.id);
  }
  for (const orphanId of canonById.keys()) {
    errors.push(`canon entry ${orphanId} has no eg-meta record — canon covers unknown ids, fail closed`);
  }
  if (errors.length > 0) return { artifact: {}, errors };

  applicable.sort();
  const artifact = {
    schema: 'g14-applicability/v1',
    derivationAlgorithm: DERIVATION_ALGORITHM,
    canonVersion: (canon as { canonVersion: string }).canonVersion,
    sourceEgMetaSha256: sha256HexBuffer(input.egMetaBytes),
    canonSha256: sha256HexBuffer(input.canonBytes),
    perEgMapping,
    g14ApplicableScriptIds: applicable,
    syntheticDevelopmentOnly: true,
    nonProductionWording:
      'synthetic development certification machinery only — this artifact authorizes nothing and carries no production weight'
  };
  return { artifact, errors: [] };
}
