// Migration-currency deployment witness (round-2 reallocated assignment 3).
//
// Contract: the artifact being launched carries an embedded manifest of the
// migration chain at build time (entries: filename + canonical sha256 per
// migration, per lib/migration-manifest). At deploy/startup the witness reads
// the database's applied-migration rows and compares them against the embedded
// expectation using the EXISTING compareMigrationManifestEntries primitive —
// exact-match semantics:
//
//   - missing applied migrations: database BEHIND the artifact — the application
//     would run against schema it does not expect; fail closed.
//   - unexpected applied migrations: database AHEAD of or divergent from the
//     artifact — rollback-without-rollback or wrong-database composition;
//     forward-only doctrine refuses both; fail closed.
//   - mismatched migration hashes: same filename, different content — applied
//     migration drifted from the artifact's canonical bytes; fail closed.
//
// Exact-match is the deliberate semantic: partial ordering (at-least-tip) would
// admit rollback compositions that forward-only migration doctrine forbids.
// The witness assumes the orchestration contract migrate-before-serve; that
// ordering is infrastructure-owned and registered here as a dependency, not
// implemented here.
//
// Signing honesty: the embedded manifest is artifact-bound tamper-evidence
// (commitSha + entries + canonical self-hash baked into the build artifact).
// Cryptographic signing requires key provisioning — owner-gated residue,
// honestly registered, not pretended.

import { compareMigrationManifestEntries, type MigrationExecutionComparison } from '@/lib/migration-manifest';

export type EmbeddedMigrationCurrencyManifest = {
  schemaVersion: 1;
  commitSha: string;
  generatedAt: string;
  migrationCount: number;
  canonicalSha256: string;
  entries: { filename: string; sha256: string }[];
};

export type MigrationCurrencyVerdict =
  | { status: 'current' }
  | { status: 'noncurrent'; comparison: MigrationExecutionComparison; detail: string };

export function evaluateMigrationCurrency(
  embedded: EmbeddedMigrationCurrencyManifest,
  appliedRows: { filename: string; sha256: string }[]
): MigrationCurrencyVerdict {
  const comparison = compareMigrationManifestEntries(embedded.entries, appliedRows);
  const problems: string[] = [];
  if (comparison.missingAppliedMigrations.length > 0) {
    problems.push(`database behind artifact — missing applied: ${comparison.missingAppliedMigrations.join(', ')}`);
  }
  if (comparison.unexpectedAppliedMigrations.length > 0) {
    problems.push(`database ahead of or divergent from artifact — unexpected applied: ${comparison.unexpectedAppliedMigrations.join(', ')}`);
  }
  if (comparison.mismatchedMigrationHashes.length > 0) {
    problems.push(`applied migration content drifted from artifact-canonical bytes: ${comparison.mismatchedMigrationHashes.join(', ')}`);
  }
  if (problems.length === 0) return { status: 'current' };
  return {
    status: 'noncurrent',
    comparison,
    detail: `migration-currency witness: database does not match the artifact's embedded migration-chain manifest — ${problems.join('; ')}. Failing closed: the application must not serve against schema other than exactly the one it was built with. Run the controlled migration runner to currency, or investigate divergence.`
  };
}

export async function assertMigrationCurrencyWitness(db: {
  query<T>(text: string): Promise<{ rows: T[] }>;
}): Promise<void> {
  // Lazy import of the build-embedded manifest: the module is overwritten at
  // build time by scripts/embed-migration-currency.ts. The committed placeholder
  // carries zero entries — in any real database composition it mismatches
  // (unexpected applied rows), which fails closed in the correct direction.
  const { embeddedMigrationCurrencyManifest } = await import('@/lib/generated/migration-currency-manifest');
  const applied = await db.query<{ filename: string; sha256: string }>(
    'select filename, sha256 from schema_migrations'
  );
  const verdict = evaluateMigrationCurrency(embeddedMigrationCurrencyManifest, applied.rows);
  if (verdict.status === 'noncurrent') {
    throw new Error(verdict.detail);
  }
}
