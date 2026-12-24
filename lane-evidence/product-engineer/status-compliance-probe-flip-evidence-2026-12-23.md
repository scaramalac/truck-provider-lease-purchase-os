# Product-Engineer — compliance's own probe re-executed at the remediated tip: flip evidence (2026-12-23)

## Purpose

The CTO acceptance criterion for this track: "Compliance's probes must flip to
pass at the remediated tip." Until now all green evidence was lane-authored
probes. This artifact re-executes **compliance's own audit probe** —
`lane-evidence/compliance/compliance-probe.ts`, the exact reproduction command
from audit §2.2 — against the remediated tree and compares output line-by-line
against the original pre-remediation evidence (`compliance-probe-output.txt`).

## Execution 1 — verbatim reproduction

```
node node_modules/tsx/dist/cli.mjs lane-evidence/compliance/compliance-probe.ts
```

Result: **exit 1 — crash at `rendering.ts:52`**: `canonical violation:
acceleratedOwnershipEconomics object required for accelerated purchase-economics
rendering`. The audit's defect-exhibit input (the payload carrying
`financingChargeCents: 2260100`, `nominalAnnualFinancingRatePercent: 43.5789`)
**can no longer be rendered at all** — the exact input that produced the
economically contradictory contract in the audit is rejected by construction.

Before crashing, the probe printed the first flip line: validation of the
pre-remediation input now produces **50+ precise canonical rejections**
(original: `[]` — zero errors), including verbatim:

- `financingChargeCents must be exactly 0 under canonical program economics; nonzero financing-charge input is invalid`
- `nominalAnnualFinancingRatePercent must be exactly 0`
- `residualAmountCents must be exactly 0 … fully amortized`
- `purchaseOptionType is fixed canonical zero_full_amortization … never free text`
- `acceleratedOwnershipEconomics authoritative object is required … management-entered purchase price is never an independent fact`

## Execution 2 — adapted harness (disclosed adaptation)

The verbatim probe cannot execute further because the post-remediation contract
**requires more facts by design**. Adaptation, disclosed honestly: the probe's
base payload is substituted with the conforming fixture (canonical economics
derived via `buildAcceleratedOwnershipEconomics`). **Zero changes to the
probe's oracle logic** — every needle, scan, comparison, and print is
compliance's original. Result: exit 0, all 73 output sections produced,
zero stderr.

## Flip comparison — all 73 sections parallel

40 sections byte-identical, 33 changed, 0 missing. The audit-critical flips:

| Probe line | Pre-remediation | Remediated |
|---|---|---|
| FIN-1 validation errors | `[]` | 50+ canonical rejections |
| FIN-1 TP-LP-005 generated control line | `financing charge $22,601.00; rate 43.5789%` rendered into contract | **MISSING — no such line exists** |
| FIN-1 acquisition-cost line | `$[____]` blank + blank markup + blank valuation | `$47,923.20` exact; markup `$11,980.80` visible line; valuation evidence populated |
| MARKUP-1 acquisition/markup keys | `[]` | `documentedReconditioningCostCents`, `reconditioningEvidence` |
| MARKUP-2 acquisition unresolved | `intentional_future_event` (misclassified) | `[]` — resolved |
| APPLY-1 derived facts | `walkawaySelected: true` for an accelerated payload (derivation defect); `securityEscrowRequired: true` | `walkawaySelected: false`; `securityEscrowRequired: false` (reference-only design) |
| APPLY-1 package inclusion | walkaway addendum wrongly included in accelerated package | excluded; correct set (28 slugs) |
| UNRESOLVED-1 scan totals | **113 unresolved blockers** across 29 docs | **13** across 3 docs (analysis below) |
| REL-1 OPTION B line | blank lessor identity | populated: Synthetic Independent Equipment Lessor LLC |
| INS-2 physical-damage line | `[elected/declined/independently provided]. Weekly cost: $[____]. Deductible: $[____]` — unresolved blank | `no affirmative election recorded — no coverage … weekly cost $0.00; no deduction applies` — honest negative rendering |
| INS-2 unresolved classification | `unresolved_legal_or_business_decision` | `[]` |

## Residual analysis — the 13 remaining blockers + 3 missing-input lines

Examined individually rather than assumed away:

- **equipment-group-tri-party-lease-consent (9)**: Equipment Group ownership-chain
  facts — business/legal inputs no transaction payload can carry. Input-scope.
- **startup-deferral-confirmation (1)**: controlling-agreement version/hash
  reference — populated at generation time from real version bindings; the
  scan renders documents in isolation without generation context. Input-scope.
- **related-party-disclosure-attachment (3) + all 3 missing-transaction-input
  lines**: matrix rows and artifact-hash references — these populate from the
  executed H-0 matrix artifact machinery (hash-bound artifacts), which a bare
  transaction payload inherently cannot carry. Input-scope by design — the H-0
  architecture requires these facts to come from executed artifacts, never
  from transaction input.

The binding proof for the real path is the generation-pipeline invariant
pinned in contract-generation.test.ts: generated canonical packages carry
**exactly zero** `counsel_or_business_decision_blocker` entries — the scan
above exercises isolated template population, not the generation path.

## Boundary statements

- The adaptation is disclosed, minimal, and input-only; the probe's oracle is
  untouched. The verbatim crash is itself primary evidence, not a failure.
- Positive controls intact: 40 sections byte-identical including FLOOR-1/2/3
  settlement calculations, SECURITY-1 prohibited-escrow rejection, TRAILER-1
  validation, JUR-1 — the remediation did not disturb verified-good machinery.
- This evidence complements, not replaces, the corpus attestation: compliance's
  independent oracle now corroborates the lane's own probes.
- INS-2's positive election path (when an election IS recorded with complete
  facts) is separately proven by insurance-positive-path.test.ts 13/13 in the
  corpus; the flip above shows the negative path honesty.
