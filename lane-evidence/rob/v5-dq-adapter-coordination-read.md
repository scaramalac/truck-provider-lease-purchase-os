# V5-05 Coordinate-Read — Landed Adapter Framework vs DQ/Identity Contract

Rob / data quality & identity, seat 05. Tip read: `32cc1f1`.
No `lane-evidence/pablo/` artifacts exist yet — pablo (mission proc
"repeated-petalite") is implementation-active but has pushed nothing; the
landed adapter surface is arsen's work (`b26a201`, `a8cdb46`, `75649f7`,
`85e22b4`, `1661705`, `tms-reference-mapping.ts`) plus specialized
reconcilers in `mock-providers.ts`. This note coordinate-reads that surface
against the canonical contract (B.1–B.11) and closes the loop on alva's
adversarial review (`alva/tms-adapter-framework-review.md`).

## Alva residual verification at source (independent, tip `32cc1f1`)

- **AA-R1 CLOSED.** `reviewDatatruckImportBatch` (datatruck-import.ts:491) now
  requires `batch.status in ('imported','approved')` — "requires a processed
  import batch". Vacuous review/approve of unprocessed batches is machine-
  rejected. Note: `'approved'` remains re-reviewable; acceptable (idempotent
  re-review), recorded.
- **AA-R2 CLOSED.** `reconcileElectronicSignature` (mock-providers.ts:246-264):
  `matches = sharesIdentity && compatibleIdentity` — match requires >=1 shared
  key AND zero contradictory keys; contradictory composite identities and
  duplicate provider envelopes both produce explicit diffs. This is precisely
  the B.6 arbitration shape (composite match + contradiction detection +
  duplicate fail-closed) — now confirmed as the reference implementation
  pattern for the contract's ambiguity rules.
- **AA-R3 CLOSED.** `reconcileTmsSettlementExport` (mock-providers.ts:371-453):
  duplicate settlement-export ids grouped and excluded as `ambiguousIds` on
  BOTH sides (diffs emitted, no first-match pick); revision, amount (bigint-
  integer, missing != equal), and load/dispatch/contractor linkage all compare
  with `!==` — no null-skip. Malformed projection rows surface as a diff.
  Residual AA-R3 items alva flagged are all addressed.
- **AA-R4 CLOSED** (consent fail-closed): `granted` + `intentConfirmed===true`
  required; withdrawn/expired/unknown actions produce typed diffs — matches
  migration 0224 DB gate posture.

## Contract cross-walk (what the landed code proves / still owes)

| Contract clause | Landed evidence | Delta |
|---|---|---|
| B.3 replay safety L1/L2 | idempotency keys, request-hash conflict, deterministic batch reference, `executions===1` replay proof (arsen item-2) | L3 envelope dedupKey still missing (G-DQ-11/13) |
| B.4 completeness tier-2 | `expectedControlTotals` gate + exact bigint totals; never auto-applied | confirmed sound |
| B.5 missing/malformed data | malformed projection => typed diff, not exception/drop | contract should adopt "malformed => diff" as normative reconcile posture |
| B.6 ambiguity arbitration | composite-identity contradiction + duplicate fail-closed patterns (AA-R2/R3 fixes) | promote both patterns to normative |
| B.8 typed dispositions | every reconcile outcome is a typed read-only diff; nothing mutates | confirmed sound |
| G-DQ-1 uuid-bypass | unchanged — CSV-side `resolveContractorId` still bypasses ledger for uuid-shaped ids | still open (design-phase, per directive no impl) |
| G-DQ-2/3/5 | unchanged | still open |

## Watch items for pablo's designs when they land

1. Real adapters MUST implement the B.6 composite-identity arbitration
   (share>=1 key, zero contradictory keys, duplicates fail closed) — the mock
   esign reconciler is the reference; flag any design that falls back to
   single-key or first-match matching.
2. `ambiguousIds`-style exclusion: rows under ambiguity are reported as diffs
   and excluded from further matching — never silently first-matched.
3. Malformed projections must produce typed diffs, not throws or silent drops
   (the `malformedProjection` pattern).
4. Envelope extension (G-DQ-11) remains the prerequisite for pablo's real
   adapters; `environment` must be server-derived not caller-declared.
5. `tms-reference-mapping.ts` conformance pattern (machine-validated
   capability mapping, fail-closed) is the right shape for vendor additions —
   extend, never parallel-invent.

Status: coordinate-read current through `32cc1f1`; continuing watch for pablo
adapter-design artifacts.
