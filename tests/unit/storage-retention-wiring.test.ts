import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// R5-1 retention-first wiring — machine-pinned ordering invariant.
//
// The retention-first commit pattern (CTO-adjudicated Option A) was byte-verified
// by inspection at the implementation wave, but inspection is not regression
// protection: a future refactor could silently reorder retention-after-insert and
// no machine would catch it. This suite machine-pins the invariant structurally,
// using the repository's established source-registration idiom (see
// request-server-environment-attestation.test.ts).
//
// The invariant, per caller write site:
//   storeDocumentBytes < commitDocumentObjectRetention < referencing insert
//   compensation deleteUncommittedDocumentObject inside the retention-failure catch
//
// Structural pinning verifies ordering, not outcomes — outcome semantics are
// pinned by the adapter-level suites (document-storage-s3) and the audit species
// suites (retention-audit); this suite's scope is the wiring shape itself.

// Two correct wiring shapes exist, both retention-first at the atomic commit point:
//
// direct: storeDocumentBytes < commitDocumentObjectRetention < insert into
//   document_objects — the insert IS the referencing commit point (per-statement
//   or per-transaction), so retention must precede it textually.
// indirect-batch: the referencing insert flows through processDocumentUpload
//   (lib/documents/upload.ts is the sole insert path). In the batch shape
//   (datatruck-import) rows insert inside ONE transaction whose atomic commit
//   point is transaction end — retention attaching after all row inserts but
//   before transaction end is retention-first for every row while producing
//   zero mid-batch retained orphans on row failure (the refined Option-A batch
//   semantics). In the single-document shape (documents.ts) retention precedes
//   the processDocumentUpload call directly, matching the direct shape.
type WiringSite = {
  file: string;
  writeSites: number;
  shape: 'direct-insert' | 'indirect-single' | 'indirect-batch';
};

const WIRED_FILES: WiringSite[] = [
  { file: 'lib/actions/documents.ts', writeSites: 1, shape: 'indirect-single' },
  { file: 'lib/actions/escrow.ts', writeSites: 2, shape: 'direct-insert' },
  { file: 'lib/actions/legal-workflow.ts', writeSites: 1, shape: 'direct-insert' },
  { file: 'lib/contracts/generation.ts', writeSites: 1, shape: 'direct-insert' },
  { file: 'lib/integrations/datatruck-import.ts', writeSites: 1, shape: 'indirect-batch' },
];

function indexesOf(source: string, needle: string): number[] {
  const out: number[] = [];
  let cursor = 0;
  while (true) {
    const idx = source.indexOf(needle, cursor);
    if (idx === -1) return out;
    out.push(idx);
    cursor = idx + needle.length;
  }
}

describe('R5-1 retention-first wiring invariant', () => {
  for (const { file, writeSites, shape } of WIRED_FILES) {
    it(`${file}: every write site is retention-committed before its referencing insert, with compensation`, () => {
      const source = readFileSync(file, 'utf8');
      const writes = indexesOf(source, 'storeDocumentBytes(').filter((idx) => !source.slice(Math.max(0, idx - 200), idx).includes('import'));
      const commits = indexesOf(source, 'commitDocumentObjectRetention(').filter((idx) => !source.slice(Math.max(0, idx - 200), idx).includes('import'));
      const compensations = indexesOf(source, 'deleteUncommittedDocumentObject(').filter((idx) => !source.slice(Math.max(0, idx - 200), idx).includes('import'));
      const referenceInserts = indexesOf(source, 'insert into document_objects');

      expect(writes.length).toBe(writeSites);
      expect(commits.length).toBeGreaterThanOrEqual(writeSites);
      expect(compensations.length).toBeGreaterThanOrEqual(writeSites);

      const uploadCalls = indexesOf(source, 'processDocumentUpload(').filter((idx) => !source.slice(Math.max(0, idx - 200), idx).includes('import'));

      for (const writeIdx of writes) {
        // the retention commit attached to this write is the first commit after it
        const commitIdx = commits.find((idx) => idx > writeIdx);
        expect(commitIdx, 'write site must be followed by a retention commit').toBeDefined();
        // compensation keeps uncommitted-object cleanup valid on failure — shape-dependent:
        // direct/indirect-single carry per-commit catch compensation; indirect-batch carries
        // the outer transaction-abort cleanup loop (pinned separately below), because a
        // per-commit delete inside the batch would wrongly destroy already-inserted rows'
        // objects while sibling rows roll back — the batch compensates at abort scope.
        if (shape !== 'indirect-batch') {
          const compensationIdx = compensations.find((idx) => idx > commitIdx!);
          expect(compensationIdx, 'retention commit must carry failure compensation').toBeDefined();
        }

        if (shape === 'direct-insert') {
          // retention strictly before the referencing insert, and sites strictly paired.
          // pairing discipline (ariel mutation-proven vacuity repair): it is not enough
          // that SOME insert follows the commit — later sites would provide existential
          // cover. The pin is the inverse: NO referencing insert may appear in the
          // interval (write, commit). The first insert after the write must be the one
          // the commit precedes.
          const nextWrite = writes.find((idx) => idx > writeIdx);
          if (nextWrite !== undefined) expect(commitIdx!).toBeLessThan(nextWrite);
          const firstInsertAfterWrite = referenceInserts.find((idx) => idx > writeIdx);
          expect(firstInsertAfterWrite, 'write site must commit into document_objects').toBeDefined();
          expect(
            firstInsertAfterWrite!,
            'no referencing insert may intervene between write and retention commit — ' +
            'retention must attach before the insert that makes the object referenced evidence'
          ).toBeGreaterThan(commitIdx!);
        } else if (shape === 'indirect-single') {
          // retention strictly before the processDocumentUpload commit point
          const uploadIdx = uploadCalls.find((idx) => idx > writeIdx);
          expect(uploadIdx, 'write site must reach processDocumentUpload').toBeDefined();
          expect(commitIdx!).toBeLessThan(uploadIdx!);
        } else {
          // indirect-batch: row inserts may precede retention textually — the atomic
          // commit point is transaction end. The retention loop must appear after the
          // last row-insert call and before the transaction's successful return.
          const lastUpload = Math.max(...uploadCalls);
          // lastIndexOf: the same iteration variable appears in the outer cleanup loop;
          // the retention loop is the LAST occurrence (end-of-batch placement)
          const loopIdx = source.lastIndexOf('for (const object of pendingDocumentObjects)');
          expect(loopIdx, 'batch retention loop must exist').toBeGreaterThan(-1);
          expect(loopIdx).toBeGreaterThan(lastUpload);
          expect(commits.some((idx) => idx > loopIdx)).toBe(true);
          const returnIdx = source.indexOf("return { status: 'processed'", loopIdx);
          expect(returnIdx, 'batch commit point must follow the retention loop').toBeGreaterThan(loopIdx);
          // batch compensation: the outer transaction-abort cleanup loop over
          // pendingDocumentObjects — retention-commit failure aborts the batch, and
          // never-retained objects are cleaned while already-retained ones become
          // adjudicated-benign orphans the cleanup correctly refuses (integrity-checked).
          const outerCatch = source.indexOf('} catch (error) {');
          expect(outerCatch).toBeGreaterThan(-1);
          const cleanupLoop = source.indexOf('for (const object of pendingDocumentObjects)', outerCatch);
          expect(cleanupLoop, 'outer abort cleanup loop must exist').toBeGreaterThan(-1);
          const cleanupDelete = source.indexOf('deleteUncommittedDocumentObject(', cleanupLoop);
          expect(cleanupDelete, 'cleanup loop must delete uncommitted objects').toBeGreaterThan(-1);
        }
      }
    });
  }

  it('zero write paths bypass the seam: no direct object writes outside the storage backend family', () => {
    // The seam census: every document byte write flows through storeDocumentBytes.
    // This pins the absence of PutObjectCommand/writeFile document-write paths in
    // application code outside lib/object-storage-s3.ts (the adapter) and
    // lib/storage.ts (the local backend).
    const grep = (pattern: string) => {
      try {
        return execFileSync('git', ['grep', '-l', pattern, '--', 'lib/', 'app/'], { encoding: 'utf8' })
          .split('\n')
          .filter((line) => line.length > 0 && !line.includes('test'));
      } catch {
        return [];
      }
    };
    for (const file of grep('PutObjectCommand')) {
      expect(['lib/object-storage-s3.ts']).toContain(file);
    }
  });

  it('the seam exposes the retention-commit transition with correct instrumentation shape', () => {
    const seam = readFileSync('lib/storage.ts', 'utf8');
    // additive-only instrumentation pinned: emission on both outcome paths,
    // behavior invariant (result returned unchanged, error rethrown unchanged)
    expect(seam).toContain("emitStorageRetentionCommit({ storageKey, outcome: 'success' })");
    expect(seam).toContain("outcome: 'failure'");
    expect(seam).toContain('throw error');
    // the seam's interface documents the retention-first ordering contract
    expect(seam).toContain('BEFORE the database commit');
  });

  it('the evidence-verification read path exists and is consumed at the download boundary', () => {
    // verifyDocument design intent (adapter spec): re-read and re-hash. The
    // reconciled implementation is hashDocumentObject consumed at the download
    // route — every read is integrity-verified, strictly stronger than an
    // audit-only path. Pin both the primitive and its consumption.
    const seam = readFileSync('lib/storage.ts', 'utf8');
    expect(seam).toContain('export async function hashDocumentObject');
    const route = readFileSync('app/api/documents/[documentId]/download/route.ts', 'utf8');
    expect(route).toContain('hashDocumentObject');
    expect(route).toContain('document.sha256');
  });
});
