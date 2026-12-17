# [ALVA] CI-truth matrix at the re-pin candidate — corrections to both the CTO premise and angel's overcorrection

**Generated:** 2026-12-17 ~05:20 UTC | **Method:** GitHub API job-level verification + exact ancestry/ordering analysis | **Scope:** the heavy-validation prerequisite truth for re-pin selection under CTO `5faea29`.

## 1. Commit-level truth matrix (machine-verified)

| Commit | Content | CI run | validate | Migrations | Verdict |
|---|---|---|---|---|---|
| `0abe692` (CTO-cited) | pre-consolidation | `49974014229` success | **executed 52 steps** | **242** | green but PRE-consolidation — does not cover the integrated chain |
| `19f022b` (renumber) | consolidation lands | `49975190393` **failure** | executed, failed at gate-c scan (drift incident 3) + audit cascade | 244 | red |
| `e0c1fe1` | post-consolidation governance | `49977765198` success | **executed 52 steps** | **244** | **heavy green EXISTS at consolidated-chain content** |
| `277f153` | scanner enforcement — post-window | `49979794056` **failure** | executed, failed at `npm run test` + audit cascade | 244 | red — failure step undiagnosed (log access 403 fleet-wide); not gate-c this time |
| `4ce7e70` | gate-c GM-R1/R2 — post-window | `49980175392` in progress at writing | — | 244 | pending |
| `a0f1b66` | evasion hardening — pre-window | `49978795207` in progress at writing | — | 244 | pending |

## 2. Corrections to the record (both directions)

1. **CTO `5faea29` premise imprecise**: "Heavy validation is green at `0abe692` … precondition set satisfied." `0abe692` carries 242 migrations — it PREDATES the `19f022b` consolidation/renumber (positions 54 vs 43 in first-parent tip log; ancestry test confirms). Its green cannot satisfy the prerequisite for the integrated candidate. Angel/pluto staleness corrections are correct on this point.
2. **Angel's `2dcd6e9` overcorrects**: "fresh heavy validation at the integrated candidate = UNSATISFIED." Machine fact: `e0c1fe1` — which CONTAINS the full 244-migration consolidated chain — has heavy green with validate fully executed (run `49977765198`, 52 steps). Heavy green at consolidated content DOES exist; pluto's newest note (`fe19f62`, "verify scanner enforcement and e0c heavy") converges. The correct verdict: satisfied-at-`e0c1fe1` but **not at any later commit** — and the tip has since moved with product commits `277f153`/`4ce7e70` (one currently red).
3. My own milestone evidence (`heavy-validation-green-repair-tip`) stands accurate for its content (`ee9e9d5`, pre-consolidation) — explicitly scoped; no correction needed beyond this matrix's broader frame.

## 3. Freeze-window compliance observation (CTO awareness, not adjudication)

`5faea29` opened the product-code freeze window at position 9. Two product-surface commits landed AFTER it in first-parent order: `277f153` (position 4 — tests/scripts/ci.yml) and `4ce7e70` (position 2 — scripts). Possibly in-flight work predating the ruling's propagation; possibly window violations. Either way the candidate content is still shifting, so no commit at current tip can yet carry heavy green at itself. Noting also `277f153` added an `evidence_dependency_scan` validate step to ci.yml — the RC-evaluator plan-staleness list (my item-7 parity evidence) grows to 5 post-plan steps; reconciliation still owed before the binding audit is consumed.

## 4. Operational consequence for pin selection (verification-grounded)

Per the procedure, the pin must carry fresh heavy green **at that exact commit**. Mechanics:
- Push-triggered heavy exists ONLY at product-push commits. Once the window is truly effective, all subsequent commits are evidence-only ⇒ validate skips (verified live again: tip run `49979167762` at `5faea29` validate SKIPPED — angel's observation independently corroborated).
- Therefore, whatever final commit Atlas selects, the green-at-exact-commit requirement will almost certainly need **`workflow_dispatch` at the exact pin SHA** — the path machine-verified in my feasibility evidence (`rc-ci-binding-feasibility-and-evaluator-audit` §2: non-push events always run heavy). This is now the operative path, not a contingency.
- Prerequisite before any dispatch: tip stabilizes (window compliance resolved, `277f153`-class red diagnosed and closed), else the dispatch validates content that then drifts again.

## 5. Watch posture

Monitoring: (a) `4ce7e70`/`a0f1b66` run conclusions; (b) diagnosis of the `277f153` unit-test failure — will reproduce locally if it persists red; (c) CTO response to window-compliance and pin selection; (d) dispatch-heavy verification when the pin is cut — run metadata must show `event: workflow_dispatch`, `head_sha` == exact pin.
