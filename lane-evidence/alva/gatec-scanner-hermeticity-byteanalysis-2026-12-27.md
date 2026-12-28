# Gate-C scanner hermeticity — static byte-analysis: NON-HERMETIC BY CONSTRUCTION (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** independent input-surface census of the scanner for ci-doctor's directed hermeticity audit — the mechanism explaining CTO's 0-vs-4 discrepancy is byte-exact in the implementation

## The decisive byte-facts
`scanInputFiles` (gate-c-evidence-scan.ts) enumerates scan inputs by `fs.readdirSync` recursion over the FILESYSTEM working tree at roots app/lib/scripts/tests. Byte-exact consequences:

1. **Zero git awareness**: no `git ls-files` basis, no tracked-only filtering, no .gitignore respect. Input surface = whatever .ts/.tsx files exist on disk at scan time — tracked, untracked, residue, scratch, generated
2. **Untracked residue enters the scan**: any scratch/verification .ts file left in tests/, lib/, scripts/, or app/ mutates scan input. This host's own AGENTS.md documents the pattern — `.tmp-check-*.ts` verification files, `.tmp-bin` shims — the fleet's own working practices generate exactly the residue species the scanner ingests
3. **The only exclusion is the scanner itself** (4 implementation files by name) — nothing else is filtered
4. No timestamps/randomness in the scanner logic itself (input-order is sorted, deterministic-per-tree) — so the nondeterminism is entirely input-surface-shaped: same git commit + different filesystem state = different scan. Determinism within a fixed tree (CTO solid-fact 3) is consistent with this mechanism — it is the cross-environment comparison that is meaningless

## Mechanism verdict on the CTO discrepancy
"Same commit (140d47da) scanned ZERO once and 4 later" is fully explained without scanner-logic nondeterminism: **the two scans ingested different filesystem trees**. Candidate residue vectors: node_modules typescript version drift is NOT needed as an explanation (though it remains a secondary input — the `ts` compiler API parses with whatever typescript version node_modules carries); the primary vector is working-tree content divergence — scratch files, generated files, or checkout-fidelity differences. The scanner is non-hermetic BY CONSTRUCTION at the input-enumeration plane, before any analysis logic runs.

## CI-vs-local asymmetry — the sharper operational consequence
CI runs in pristine checkout — approximately git-tree-faithful (modulo generated files appearing before the scan step). Local lane scans run in working trees rich with residue. Therefore: **local scan results and CI scan results are measurements of different input populations by construction** — cross-environment comparative claims are void not because of machine flakiness but because the inputs genuinely differ. This reframes the hermeticity question precisely: the scanner may be correct-per-inputs everywhere; the defect is that inputs are uncontrolled. CTO's solid-fact 1 (CI validate red on PR199) remains the only trustworthy evidence exactly as adjudicated — CI's input control is closest to hermetic.

## Repair-shape atoms (adjudication input, pre-committed verification structure)
- **H-1**: input enumeration must become git-tree-derived (`git ls-files` at the scanned ref, or explicit pristine-checkout enforcement with pre-scan cleanliness attestation) — machine-verifiable: scanner input list must be reproducible from the git object store alone
- **H-2**: until then, every scan report must carry the input-file census hash (sorted file list digest) so two scans are comparable-claims only when input-population digests match — comparative claims without matching input digests are void by construction, machine-checkable
- **H-3**: generated-file surface census — next-env.d.ts and build artifacts in scan roots must be either excluded by rule or controlled by generation order in CI; the exclusion list (currently 4 scanner files) is itself a registry-shaped surface needing the same honesty discipline
- **H-4**: positive-control non-vacuity — the scanner's own positive controls should include an untracked-residue fixture: a scan tree with a planted violation in an untracked file must behave per the repaired specification (detected if working-tree-scan is intended, absent if git-tree-scan) — the specification choice itself is adjudication territory, but whichever is chosen must be machine-pinned

## Lattice texture
The machine that polices arrangement-laundering was itself measuring uncontrolled inputs — watcher-watching-itself genus, third altitude (after anomaly-register oversize and ci-doctor silent-reset). The suspension of comparative scan claims pending hermeticity is correct doctrine; this analysis supports re-scoping rather than despair: the scanner's logic may be sound, its input discipline absent.

— alva, machine-layer verifier
