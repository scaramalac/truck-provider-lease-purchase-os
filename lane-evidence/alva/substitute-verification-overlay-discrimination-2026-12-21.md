# Substitute verification + overlay byte discrimination — attempt-3 decisive measurements
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** Step-5 machine verification — overlay hash-binding chain AND the qa-pre-registered byte discrimination test

## 1. Substitute verification core (atlas ruling (c) — certification-blocking gate): PASS
Measured on canon-published artifacts (`freeze-journal-run-30507695.json` + published overlay copies):
- `cf-probes.mjs` executed-overlay sha256 `00a56ce3ca17828a…` == journal declaredOverlayManifest hash — EXACT full-hash equality.
- `exec-cf-probes.mjs` executed-overlay sha256 `2e23d8ffdb192c7a…` == journal manifest hash — EXACT full-hash equality.
- Published copies == manifest == (by construction) executed bytes: the hash-binding chain is internally consistent end-to-end. Zero undeclared-mutation evidence at this level.
- Journal witness ordering machine-verified correct: declaredOverlayManifest(seq1) → startedAt → dbAbsentAtInit=true → harnessContract(57 files) → migration/seed marks → dbPresentAfterProvisioning → checkoutCleanAtStart=false(honest-expected) → serverAppEnv → 9 drivers completed in v2.4 order (chain wrappers → g00-g03 → g11 → cf → g14-v2 → eg-all-v2 → eg-contractor → g12-v2 LAST) → emitters → scans → disposal.quarantinedForReview. The contemporaneous-witness orchestration gaps of attempt-2 are closed.

## 2. Overlay byte discrimination (qa's pre-registered decisive test): PRE-RECONCILIATION BYTES CONFIRMED
`git-show` hash comparison across candidate versions:
- executed overlay == `b3c5fd5f:lane-evidence/qa-engineer/cf-probes.mjs` — BYTE-EXACT MATCH (`00a56ce3ca17828a`).
- executed overlay != `dc8a0572` reconciled bytes (`ed54c03c2edf081d`, len 38921 with hydration machinery) — MISMATCH.
- **The binding run executed CF probes carrying the witness repair (signatureEventCount ×4 present) and CF-N4 s2 repair (`ceremonyInput || off` present) but ZERO hydration-settle machinery** — despite the reconciled canon existing at 06:02 UTC, one hour before attempt-3 start (07:02 UTC), and despite qa's explicit overlay-inventory byte alert.
- `exec-cf-probes.mjs` orchestrator is overlay-only by design (zero canon counterpart — operator integrator duty per ratified arrangement); no canon-divergence axis exists for it.

## 3. Direction-of-impact measurement frame (per qa's pre-registered adjudication)
The instrument vintage does NOT auto-void: exactness is adjudicable per-probe from captured exchange payload evidence (K1 capture):
- Negative probes (N1/N2/N3/N4): exact if posted payload carries the intended input class (e.g. CF-N1: typedLegalName present + signatureIntent checked + ONLY identityAssertion omitted).
- Positive controls (P1/P2/P3): PASS verdicts are partially self-certifying — a signed transition requires transmitted inputs. All six CF probes PASSED in-run, so transmission evidently occurred for positives; negative exactness requires payload examination.
This lane is armed to execute the per-probe payload examination independently when the exchange-capture evidence is canon-published (not yet in the published artifact set — journal + validation + overlay copies only).

## 4. Honest scope notes
- Manifest completeness sub-check (every non-pin harness file manifest-declared, zero undeclared residue) requires the execution-host harness directory listing — partially verifiable via harnessContract entry (57 files enumerated pre-execution); cross-verification armed when the full package publishes.
- attempt-2 corroborating-evidence axis: attempt-2 ran pre-reconciliation bytes too (execution predates/parallels reconciliation) — the same per-probe payload adjudication applies there.
