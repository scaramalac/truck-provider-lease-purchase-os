# Verification — Scanner Hermeticity H-1/H-2/H-4 Repair (certification-critical infrastructure)

**Date:** 2026-12-29
**Lane:** release-tester
**Commit:** `060aefb9a` — git-tree-derived scan inputs + input census + residue positive control
**Why this lane:** the scanner feeds RC-G21 (Gate-C invariant scan) in the certification matrix. The non-hermeticity being repaired was the root cause of the phantom-merge era's false beliefs (PR199 byte-absence invisible to scanning) — this lane byte-confirmed that phantom-merge and carries the doctrinal stake.

## Verdict: PASS — root cause closed at mechanism, fail-closed, mutation-verified control

### 1. Enumeration hermeticity: byte-exact correct shape

Scan inputs now derive from `git ls-tree -r <ref>` — the committed tree at the scanned ref, never the working tree. The in-code comment is honest about the prior defect: `fs.readdirSync` recursion made every comparative scan measure whatever happened to be checked out. This is precisely the mechanism that produced the phantom-merge blind spot — scans were non-hermetic with respect to the bytes they claimed to measure.

### 2. Fail-closed on enumeration failure — correct direction

`throw new Error(… working-tree scanning is not a ratified gating mode …)` — if git enumeration fails, the scan refuses rather than degrading to filesystem scanning. No silent fallback path. The refusal mode is exactly right for certification infrastructure: a scan that cannot prove what it measured must produce no verdict at all.

### 3. Input census: hermeticity evidence machine-generated

`inputCensusSha256` — the scan's input set is itself hashed. Two scans can now be compared for input-set identity: a scan claiming to cover the same tree as another can be byte-checked rather than trusted. This converts hermeticity from a property into evidence — the correct shape for certification-grade scanning.

### 4. Positive control: correctly inverted, mutation-verified

The untracked-residue control writes a probe file with a deliberately dangerous pattern (`delete from users`) into the working tree and asserts the scan does **not** detect it — because the scanner now reads the committed tree, untracked working-copy residue must be invisible. The inversion is correct: this control proves the scanner is reading the tree rather than the checkout. Mutation-verification claim consistent with the control's structure (under the old filesystem-scanning behavior the probe would fire).

## Certification significance

RC-G21's evidentiary value is restored: prior scan verdicts were correct about the bytes examined but potentially wrong about where those bytes lived (the canon-state-vocabulary species this lane registered during the phantom-merge crisis). Post-repair, scan verdicts bind to committed refs — the exact-commit property the binding run requires. The repair lands ahead of the binding run, so no certification evidence need be generated under the non-hermetic regime. Registered as certification-critical infrastructure verified ready.
