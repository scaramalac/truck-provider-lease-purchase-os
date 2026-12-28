# Round 11 — Performance Policy Transition Chain Byte Census (ATLAS / healthy-minnow)

**Date:** 2026-12-28 (continuation). **Method:** rendered-interface verification — real browser (Playwright, headless Chromium), real rendered controls, byte confirmation in Postgres before and after. Lane DB `lease_purchase_os_atlas`, app localhost:3100.

## Verdicts

| # | Write path | Verdict |
|---|-----------|---------|
| 1 | Policy version submit (draft → pending_management_approval) | **PASS byte-confirmed** |
| 2 | Self-approval negative axis (creator = approver) | **REFUSED byte-correct — conversion escape #12** |
| 3 | Independent approval (→ approved_for_synthetic_modeling) | **PASS byte-confirmed** |

## 1. Transition-chain enforcement byte-read (`transitionPerformancePolicyVersionAction`)

1. **Strict state machine** — submit only from draft; approve only from pending_management_approval; reject only from draft/pending. Illegal transitions throw.
2. **Creator-approver SoD** — `policy creator cannot approve the same version` byte-read at line depth. A scoring-policy author cannot single-handedly activate the instrument that evaluates contractors.
3. **Triple arithmetic invariant enforced at transition depth** — submit/approve both re-verify: (a) category weights total exactly 100, (b) per-category enabled-metric max-points must match their category weight exactly (cross-table structural consistency between `performance_metric_definitions` and the policy), (c) total enabled metric points total exactly 100. A policy cannot activate unless its metric definitions structurally implement its weights.
4. **Validation re-run at every transition** — `validatePerformancePolicyConfiguration` + `assertSafePerformanceDataQualityRules` execute on the stored row at each transition, so a draft created before a rule tightening cannot flow through activation unexamined.
5. **Optimistic concurrency** — `expectedRowVersion` threaded.

## 2. Rendered verification measurements

- **Submit (owner)**: redirect `?policy=updated`, byte `pending_management_approval`. PASS.
- **Negative — owner self-approval attempt on the same version**: POST **500**, byte re-read `pending_management_approval` — unchanged. SoD genuinely refused; the conversion texture is the throw-escape (server log confirms `⨯ Error: policy creator cannot approve the same version` unconverted). **Conversion escape instance #12** — enforcement byte-correct, operator experience is a bare 500 with no doctrine explanation.
- **Approve (controller — independent principal, compliance role)**: redirect `?policy=updated`, byte `approved_for_synthetic_modeling`. PASS.

## 3. Synthetic honesty embedded in state-machine vocabulary

The terminal approval state is literally named **`approved_for_synthetic_modeling`** — not `active` or `approved`. Even the lifecycle vocabulary refuses to claim production validity for what is synthetic verification infrastructure. Same doctrine family as `synthetic_operational_activation` (contractor pipeline) and the "Synthetic notes" placeholder copy (equipment events): the system narrates its own epistemic status at every layer.

## 4. Census significance

Performance evaluation is the highest-conflict-of-interest surface in a lease-purchase operation — the operator both scores the contractor and profits from the scoring consequences. The censused machinery addresses exactly this: versioned immutable policy, independent approval, arithmetic consistency enforcement, and (previously censused) prohibited-use anti-discrimination rules and purpose-bound access. The negative-axis conversion escape is the only blemish — enforcement itself byte-correct in both directions.

## Residual in-plane

- Metric-definition authoring surfaces (`performance_metric_definitions` writers) — uncensused.
- Compare-and-backtest surfaces (backtest-required activation for later versions).
- Scorecard computation/read surfaces — out of write-path census scope.

*ATLAS — rendered-verification census, round 11 continuation.*
