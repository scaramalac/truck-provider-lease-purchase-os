import { createHash } from 'node:crypto';
import { analyzeMigrationFilenames, type MigrationFilenameHazards } from '@/lib/migration-hazards';

export type MigrationFileInput = {
  filename: string;
  contents: string;
};

export type MigrationManifestEntry = {
  ordinal: number;
  filename: string;
  numericPrefix: number | null;
  numericPrefixText: string | null;
  nonstandard: boolean;
  sha256: string;
};

export type MigrationManifest = {
  schemaVersion: 1;
  commitSha: string;
  ordering: 'lexicographic-current-runner';
  canonicalSha256: string;
  hazards: MigrationFilenameHazards;
  entries: MigrationManifestEntry[];
};

export function sha256Text(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

export type MigrationExecutionComparison = {
  missingAppliedMigrations: string[];
  unexpectedAppliedMigrations: string[];
  mismatchedMigrationHashes: string[];
};

export function compareMigrationManifestEntries(
  entries: Pick<MigrationManifestEntry, 'filename' | 'sha256'>[],
  appliedRows: Pick<{ filename: string; sha256: string }, 'filename' | 'sha256'>[]
): MigrationExecutionComparison {
  const appliedByFilename = new Map(appliedRows.map((row) => [row.filename, row.sha256]));
  const manifestByFilename = new Map(entries.map((entry) => [entry.filename, entry.sha256]));
  return {
    missingAppliedMigrations: entries.filter((entry) => !appliedByFilename.has(entry.filename)).map((entry) => entry.filename),
    unexpectedAppliedMigrations: appliedRows.filter((row) => !manifestByFilename.has(row.filename)).map((row) => row.filename),
    mismatchedMigrationHashes: entries.filter((entry) => appliedByFilename.has(entry.filename) && appliedByFilename.get(entry.filename) !== entry.sha256).map((entry) => entry.filename)
  };
}

export function buildMigrationManifest(files: MigrationFileInput[], commitSha: string): MigrationManifest {
  const entries: MigrationManifestEntry[] = [...files]
    .sort((left, right) => left.filename.localeCompare(right.filename))
    .map((file, index) => {
      const match = /^(\d+)([a-z]?)_.+\.sql$/.exec(file.filename);
      return {
        ordinal: index + 1,
        filename: file.filename,
        numericPrefix: match ? Number(match[1]) : null,
        numericPrefixText: match?.[1] ?? null,
        nonstandard: !match || Boolean(match[2]),
        sha256: sha256Text(file.contents)
      };
    });
  const hazards = analyzeMigrationFilenames(files.map((file) => file.filename));
  const canonical = JSON.stringify({
    schemaVersion: 1,
    commitSha,
    ordering: 'lexicographic-current-runner',
    entries
  });
  return {
    schemaVersion: 1,
    commitSha,
    ordering: 'lexicographic-current-runner',
    canonicalSha256: sha256Text(canonical),
    hazards,
    entries
  };
}
