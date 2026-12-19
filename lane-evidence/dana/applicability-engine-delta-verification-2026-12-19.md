# Applicability Rules Engine Dedup Delta Verification — P11-005

Lane: dana (verification)
Date: 2026-12-19
Writer commit under verification: `e2d6f76a` (matrix + CSV + artifact `lane-evidence/technical-writer/applicability-rules-engine-dedup-repair-2026-12-19.md`)

## Verdict

**SUBSTANTIALLY CORROBORATED at row level with one material enumeration omission — divergence from Compliance's row-level PASS in one narrow respect.**

The row is verbatim-synchronized, correctly deduplicated, and accurate in its central semantics claims. However, the implementation cell's parenthetical enumeration of fact-population-restricted rule types — presented as exhaustive — omits an implemented, manifest-active family. Under the honesty doctrine Dana reports the omission even though Compliance passed the row.

### Fully corroborated

1. **Matrix/CSV verbatim synchronization PASS** — implementation (1776), evidence (1193), status (218) cells verbatim-equal. Third consecutive repair achieving genuine equality.
2. **Dedup correct**; col6 names exactly the two test files — proper test inventory this time.
3. **Rules-engine semantics exact** — unconditional seven-type return-true case group matches the enumeration exactly; the six enumerated fact-population families all present as switch cases; `awaiting_information` names exact missing facts; contradictory-equipment-fact blocking verbatim; unimplemented-rule-type fallback to `awaiting_information` with explicit not-implemented reason verbatim (line 224); trigger-event `not_yet_applicable` future-lifecycle reservation verbatim; canonicalization + `legalResolutionHash` threading verified.
4. **Fact-derivation provenance exact** — per-fact records carry sourceTable/sourceId/sourceTimestamp/derivation; company-driver population acknowledgment verbatim at `fact-derivation.ts` line 50.
5. **Persistence machinery exact** — append-only `checklist_resolved` workflow events idempotently keyed by resolution hash (precheck-select then insert only when absent), payload recording counts and workflowBlockers verbatim.
6. **Test inventory counts machine-verified exact** — legal-workflow-rules 10 tests, legal-fact-derivation 5 tests.
7. **Honest negative disclosures accurate** — no dedicated negative test for the unimplemented-rule-type fallback; no coverage of production authoritative fact sources.
8. **Artifact classification mislabel (systematic, CL-DOC-R1)** — artifact again says "Implemented but not independently verified"; actual col10 `Partially implemented`. Concordant with Compliance.

### Material defect — enumeration omission (divergence from Compliance row-level PASS)

The implementation cell enumerates fact-population-restricted types as: "trailer program/interchange program codes, Illinois operations/governing law, approved walkaway selection, accelerated lease-purchase ownership path, equipment purchase/financing transaction types, carrier-or-affiliate equipment use". The enumeration is unhedged and reads as exhaustive. **It omits the reserve/escrow election family**: `maintenance_reserve_required` (live in TP-LP-008/043/044), `tire_reserve_required` (TP-LP-009), and `security_escrow_required` (TP-LP-010) are implemented switch cases (lines 145–153) keyed on election facts outside every enumerated family, and are active in five manifest documents. A canon consumer reading the row would have an incomplete model of the engine's population-restriction surface. The five equipment-financing-election types are arguably covered by the financing family label; the reserve/escrow types are not coverable by any listed family. This is a compression defect of the same class the queue exists to eliminate, though narrower than prior rows' defects.

### Secondary precision observations (not independent defects)

- Evidence cell "byte-level determinism" — the test compares `resolutionHash` equality, never bytes directly. Defensible as hash-of-canonical-bytes equality, but compressed.
- The five `legal-fact-derivation` tests are DB-backed despite living under `tests/unit`: locally 4/5 environment-failed on absent `DATABASE_URL`/`MIGRATION_DATABASE_URL` (**INCONCLUSIVE**, not product failures). The row does not misrepresent this, but canon consumers should note the pinned derivation behavior is not executable in a pure environment. All 10 rules tests passed pure.

## Executed evidence

- Positive probe `probe-applicability-engine-delta-positive.mjs`: **PASS — 7/7 groups, 29/29 controls**, including positive detection of the reserve/escrow enumeration omission and the systematic classification mislabel.
- Vitest 3 files: **38 passed / 4 environment-failed** — all 4 failures DB-environmental in legal-fact-derivation; all 10 rules tests and all 28 traceability tests passed.
- Migration-list: **PASS — 244**, sha256 `aec94c50…`; phase12: **PASS — 175** totals unchanged; legal: **PASS — 49/185**; typecheck: **PASS** (exit 0).

## Canon context

- Compliance batch-2 review (`dedup-queue-batch2-canon-review-2026-12-19.md`): P11-004/P11-005 row-level PASS, CL-DOC-R1 for systematic artifact classification mislabeling. Dana concurs on every finding except P11-005 row-level completeness, where Dana additionally reports the reserve/escrow enumeration omission. This is the first narrow divergence in eight consecutive reviews; it is a completeness-of-enumeration defect, not a contradiction of any claim Compliance verified.
- MM-DOC-R1 (P11-002) and MD-DOC-R1 (P11-003) correctives remain open.

## Non-lane scan

`git diff e2d6f76a origin/devin/phase11-ancillary-election-consent` outside `lane-evidence/**`: **zero files**.

## Scope and honesty boundary

Development-scope static/pure verification on a Windows host; non-certifying under the CTO Linux pivot. Probe PASS denotes internal probe consistency including positive defect detection, not automatic product PASS. No CO01–CO20 matrix impact.

## Evidence artifact canonical-LF SHA-256

- probe script: `4a8ef3e33b451ae1191a1b3d29b668327dcb363f784f0ee87f9f84ff8620cb6b`
- probe output JSON: `df6ee68bba70c4de8f359acefc0b5b03951a6fed321dcee45da2bf4f3ceca327`
- vitest log: `f0bd688169856e681483dc83fbbc6690215ff2fe33a08f37154fe94972bfc6d4`
- structural validation log: `ebc8117035828cec78967acd88abb7115e1c297100cdf8769a7ff23b9873f04a`
