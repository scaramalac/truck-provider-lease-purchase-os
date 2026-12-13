export type MigrationFilenameHazards = {
  duplicateNumericPrefixes: Record<string, string[]>;
  nonstandardFilenames: string[];
  missingSequenceNumbers: number[];
};

export function analyzeMigrationFilenames(filenames: string[]): MigrationFilenameHazards {
  const migrations = filenames.filter((file) => file.endsWith('.sql')).sort();
  const byNumber = new Map<number, string[]>();
  const nonstandardFilenames: string[] = [];
  let lowest: number | null = null;
  let highest: number | null = null;
  for (const filename of migrations) {
    const match = /^(\d+)([a-z]?)_.+\.sql$/.exec(filename);
    if (!match || match[2]) {
      nonstandardFilenames.push(filename);
    }
    if (!match) continue;
    const migrationNumber = Number(match[1]);
    byNumber.set(migrationNumber, [...(byNumber.get(migrationNumber) ?? []), filename]);
    lowest = lowest === null ? migrationNumber : Math.min(lowest, migrationNumber);
    highest = highest === null ? migrationNumber : Math.max(highest, migrationNumber);
  }
  const duplicateNumericPrefixes: Record<string, string[]> = {};
  for (const [migrationNumber, files] of byNumber) {
    if (files.length > 1) duplicateNumericPrefixes[String(migrationNumber).padStart(4, '0')] = files;
  }
  const missingSequenceNumbers: number[] = [];
  if (lowest !== null && highest !== null) {
    for (let migrationNumber = lowest; migrationNumber <= highest; migrationNumber += 1) {
      if (!byNumber.has(migrationNumber)) missingSequenceNumbers.push(migrationNumber);
    }
  }
  return { duplicateNumericPrefixes, nonstandardFilenames, missingSequenceNumbers };
}
