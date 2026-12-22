# product-engineer — R-1 contractor-signing deadlock: production-path seam defect found and repaired (2026-12-22)

## The most significant finding of the hardening phase

**My own R-1 implementation deadlocked the production contractor signing path
end-to-end — and no probe in the corpus could see it until the full modified-suite
inventory was executed.**

The mechanism: migration 0224's controlled function
`legal_complete_contractor_embedded_signing` finalizes execution inside the
completion chain — inserts executed evidence, transitions document instances to
`executed_copy_delivered`. Migration 0252's R-1 gate (correctly) requires a matched
provider reconciliation to already exist at that transition. But reconciliation for
an embedded completion cannot exist before the completion itself — chicken-and-egg.
**Every real contractor embedded signing completion raised the gate exception.**
The production electronic signing path was impossible.

Why the probes missed it — exactly the seam doctrine's prediction:
- execution-decision-gates probes test the gate machinery directly with controlled
  fixtures (absent→raise, matched→succeeds) — one side of the seam
- signature-lifecycle/legal-lifecycle suites use `completeSyntheticEmbeddedSession`,
  which self-records reconciliation (the R-1 wiring built there) — the other side
- contractor-signing-isolation exercises the REAL controlled-function path — and was
  never executed in any sweep, despite being in the tree's modified-file set

## Detection chain, honestly recorded

Full-corpus inventory revealed four tree-modified suites never run in any sweep.
First execution: contractor-signing-isolation 3/3 completion tests failed with the
gate exception. Root-caused to the deadlock within the hour.

## Repair — migration 0254 (lane's sixth migration)

`0254_contractor_signing_reconciliation_gate_alignment.sql`: CREATE OR REPLACE of
the controlled function, byte-identical to 0224 except one inserted block —
verified byte-identity mechanically after stripping the insert. The block records
the honestly-marked synthetic simulated-provider-confirmation reconciliation
(`webhook_confirmation`/`matched`, validationBoundary 'deterministic internal
synthetic lifecycle validation only; not real provider reconciliation evidence',
recordedAtControlPoint pinned) **after envelope completion, before finalization** —
the production-truthful ordering (signing completes, provider confirms,
reconciliation matches, execution finalizes), mirroring the exact approved pattern
in finalizeSyntheticEnvelopeIfComplete.

Line-ending note: fleet canonical form is pure LF; the generated file initially
mixed LF header with CRLF extracted body (0224 is CRLF), refused by the migration
canonicalizer — normalized, applied clean.

## Verification — enforcement unimpaired, legitimate path unblocked

- contractor-signing-isolation **7/7** (was 3 failing) — real path completes,
  cross-contractor/cross-tenant/wrong-user/wrong-name/noncontractor rejections
  intact, concurrent-completion lock intact
- execution-decision-gates green — **R-1-P1-ABSENT-RAISE still raises**: the gate
  blocks execution when reconciliation is genuinely absent; the repair adds the
  honest reconciliation to the legitimate path, it does not weaken enforcement
- signature-lifecycle, legal-lifecycle-operations, signing-gate-c2a green (27/27 batch)
- launch-gate-ratchet, posted-row-privilege-audit, spec-probe-ids, c1, h0 green (23/23 batch)
- **50/50 across 10 suites** on isolated lane DB, migration applied through the
  canonical migrate tool

## Steward-coordination inventory update (supersedes the five-migration package)

Lane migration series is now SIX: 0249 reference-only legal manifest eligibility,
0250 canonical acquisition evidence, 0251 financing election matrix artifacts,
0252 execution reconciliation gate + decision review enforcement,
0253 privileged action step-up MFA, **0254 contractor signing reconciliation gate
alignment** (function replacement, byte-identity-verified except the documented
insert). Renumbering-coordination question to arsen is unchanged in substance;
the series length is now six.

## Meta-lesson for the fleet

A suite's presence in the tree proves nothing; only execution does. Four
tree-modified suites had never run in any sweep because batch composition was
curated by memory rather than diff-derived. Corrective adopted: sweep composition
must be derived from `git status` modified-file inventory, not curation. The
remaining three modified-never-run suites (settlement-floor-lifecycle-actions,
settlement-permission-boundary, settlement-tractor-payment-linkage) pass —
verified in the detection batch before root-causing began (33/36 with the 3
isolation failures being the only failures).

## Standing

Uncommitted per doctrine. This defect would have shipped to integration review
as a production-path breakage invisible to every green suite — the strongest
vindication yet of the full-corpus discipline.
