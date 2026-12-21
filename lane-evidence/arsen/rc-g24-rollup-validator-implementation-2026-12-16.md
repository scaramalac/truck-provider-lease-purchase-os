# Arsen implementation evidence — RC-G24 machine rollup/validator

**Date:** 2026-12-16 | **Lane:** arsen (implementer) | **Routing:** CTO `1cb2574` (rc-g24-rollup-implementation-routing-2026-12-16.md), Noe relay `0ddaf1d` | **Blueprint:** pluto `rc-g24-machine-rollup-validator-blueprint-2026-12-16.md` (fa51bd5, refreshed 11037bc)

**Boundary:** synthetic development evidence tooling only. Nothing here authorizes production use, release-candidate acceptance, or freeze execution. Freeze execution remains gated on accepted harness wiring plus independent verification per the lane-separation doctrine.

## Scope delivered (blueprint section 12 file plan, all six items)

1. **`lib/rc-g24-uat-rollup.ts`** (~1100 lines) — pure validator module:
   - full rollup schema/types (`rc-g24-uat-rollup/v1`), canonical serialization, `ArtifactRef` hash/byte-length verification through an injected `ArtifactProbe` (CLI reads bytes from disk; tests inject in-memory bytes — the validator never trusts driver/assembler hash summaries);
   - all 15 check families R24-SCHEMA through R24-MANIFEST, each fail-closed;
   - comparator machine evaluation for all 10 comparators — claimed `pass` flags are recomputed from `expected`/`observed`, never self-attested;
   - vacuous-observation rejection (bare pass-words are nonconforming even when machine-consistent);
   - the script-specific assertion registry (per-global required keys per blueprint 3.1, EG keys per 3.2, `fixture_gap_named` machine-checkable convention for lawful fixture gaps, `g14_cross_reference` enforcement with canon-injected applicability);
   - G12 Cartesian-matrix validation (exact 12 combinations, strict purpose-token shape/uniqueness, `legal_<report>.<format>_exported` action shape, exactly-one-row correlation, byte/hash/length equality against recomputed response artifacts, unauthenticated-probe fail-closed shapes, controlled rate-limit negative probe);
   - retired-Atlas-UUID denylist — 18 rehearsal constants harvested from `lane-evidence/atlas/uat-execution/*.md`;
   - CI-gate linkage that parses the embedded v2.1 artifact and **re-runs `evaluatePhase12CiGateEvidence` over the embedded evidence** — a copied pass verdict whose evidence re-evaluates to fail is rejected (control 20 machine-proven);
   - waiver validation (named authority, expiry unexpired at validation time, commit-bound, narrow scope, never global scripts/G12/legal-boundary-critical);
   - verdict semantics `pass`/`conditional_disposition`/`fail` with exit codes 0/3/1/2 — the FAIL-text/zero-exit defect class is structurally foreclosed.

2. **`scripts/validate-rc-g24-uat-rollup.ts`** — CLI: `--package <dir>` reads the freeze package, filesystem probe with traversal/absolute-path rejection, writes `rollup-validation.json` with validator self-provenance (implementation file hashes pinned per blueprint section 9), verdict-honest exit codes. Smoke-verified: missing rollup.json → exit 2; unparseable JSON → exit 2; schema-wrong input → exit 1 with 18 findings and artifact written.

3. **`scripts/assemble-rc-g24-uat-rollup.mjs`** — assembler: collects `uat-harness-v2-run/1` driver outputs with machine `scriptEvidence` blocks plus the required member artifacts, recomputes every hash from bytes on disk, emits `rollup.json` with a deduplicated artifact manifest. Fail-closed defaults: an unscanned package's boundary block defaults to the unsafe value so it can never validate. CI-gate linkage summary fields are transcribed from the parsed artifact, never assembler-asserted.

4. **`tests/unit/rc-g24-uat-rollup.test.ts`** — **41/41 PASS**:
   - all 22 blueprint section-9 non-vacuity controls (positive minimal fixture; missing/duplicate inventory; one-hex-char commit drift; `lease_purchase_os_atlas` rejection; manifest-equality requirement; seed-count vacuity; driver-hash/v1-import failures; retired-UUID reuse; G12 purpose-token/exactly-one-row/byte-length/Cartesian-completeness/unauthenticated/rate-limit controls; G14 rollback proof; waiver authority/expiry/G12-targeting; secrets/production-approval language; wrong-commit CI artifact; copied-pass-verdict re-evaluation failure; malformed input; conditional_disposition never-pass);
   - comparator machine-evaluation pins, self-attestation rejection, vacuous-observation rejection;
   - artifact integrity: byte tampering fails hash recomputation, missing artifacts fail, path traversal fails closed, controlled credentials in serving fail closed, NOT_RUN never waivable, expired waivers fail;
   - **CLI end-to-end subprocess pins**: valid on-disk package exits 0 with passing artifact + self-provenance; malformed invocation exits 2 (spawned via `process.execPath --import tsx` for cross-platform determinism — plain `npx` is not an execFile target on win32);
   - inventory-drift guard (item 5).

5. **Inventory-drift guard** — the validator's exact 52-ID inventory is pinned against both authorities at the same commit: `docs/phase11-execution-gate-uat-scripts.md` headings (`### UAT-Gnn`/`### EG-nn` in exact order) and canon `eg-meta.json` (exactly EG-01..EG-37). Drift in any authority fails the test closed.

6. **CI/evidence fast-path classification** — documented in `docs/rc-g24-rollup-validation.md`: validation tooling lives in non-documentation paths so every tooling change forces heavy validation at push time; evidence-only publication rides the docs-only fast path; machine-read carve-outs remain forced-heavy.

## Validation battery

| Check | Result |
|---|---|
| `tests/unit/rc-g24-uat-rollup.test.ts` | **41/41 PASS** |
| typecheck (`tsc --noEmit`) | clean, zero errors |
| eslint (three new files) | clean |
| `validate:legal` | passed with standard execution blockers (49 documents, 185 decision rows) |
| `scan:secrets` | passed (1650 tracked files) |
| `scan:gate-c` | **zero violations**, byte-identical across two runs, no rc-g24 registration required (pure in-memory fixtures, no fixture-lane DB writes) |
| assembler syntax | `node --check` clean |
| build | (see final status below) |

## Design decisions within blueprint latitude

- **`artifactManifest` top-level array** implements R24-MANIFEST: the rollup must enumerate every artifact it references; each entry is recomputed. The assembler derives it by walking all refs in the rollup.
- **`fixture_gap_named` assertion convention** makes blueprint 3.2-item-7 machine-checkable: BLOCKED_FIXTURE_GAP without it is the invalid blanket-not-applicable shape.
- **`g14ApplicableScriptIds` injection** — canon-derived applicability is caller-supplied; when injected, consequential-mutation gates lacking the cross-reference fail closed. The cured/cured-negative pair is pinned in the suite.
- **CLI subprocess tests** use `process.execPath --import tsx` after `npx` proved unresolvable as an execFile target on win32 — the pin is cross-platform deterministic.

## Honest limitations

- The assembler's `scriptEvidence` driver-output contract is forward-looking: freeze-time drivers must emit machine evidence blocks for full inventory assembly. Drivers lacking them produce inventory gaps the validator fails closed on — intended behavior, but the executor should expect assembler iteration during the first freeze rehearsal.
- The freeze-run database/host environment is unpinned here by design; the validator consumes whatever the package attests and validates its shape.
- The full unit suite is not run locally per host-saturation constraint; the targeted suite plus static battery ran green and heavy CI is the fleet verification mechanism.

## Generated-artifact hygiene

`docs/evidence/gate-c-final-zero-count-scan.json` (massive local regeneration noise) and `build/legal-validation.json` (timestamp-only) were restored uncommitted per established lane protocol.

## Race addendum — BRANCH-AUTH-2 parallel implementation (accurate accounting)

Angel's flag on `c6bef66` was correct: branch claims were validated only for internal self-consistency. Root cause: the CTO routing pointed at `lane-evidence/pluto/rc-g24*` files and I read the blueprint but not the implementation packet where BRANCH-AUTH-2 lives — process lesson: glob-read ALL matching routing files.

I implemented the fix in parallel with the fleet, but `7cad329` (identical design: external `expectedBranch` fail-closed, CLI `--expected-branch` required, freeze/artifact/run anchoring) landed first and angel verified closure at 42/42. My duplicate was correctly dropped rather than churning a verified surface. Independent convergent design corroborates the adjudicated shape.

Residual delta contributed in this commit instead:
- BRANCH-AUTH-2/BRANCH-SCOPE-1 doctrine documentation in docs/rc-g24-rollup-validation.md — the packet's explicit documentation requirement was uncovered
- two additive regression pins (44/44): null-provenance qualifying-run rows fail closed; foreign-branch qualifying runs fail even when the artifact-level branch matches doctrine — both verified against the landed implementation before pinning
