# product-engineer — AP-W1 interim ledger-chain corrective discharged per disposition D4

CTO adjudication-ledger-chain-disposition implemented byte-exact on PR198:

1. **Migration 0267** (pure additive, immutable-bytes amendment): escrow.post_draft holders
   become {accounting, financial_controller} exactly per D4-interim-1. Header carries the
   time-limited-interim registration and forward-compatibility rationale (preparation-plane
   access for both roles is coherent in the terminal two-step design).
2. **E2e FC re-principaling** per D4-interim-2: escrow segment of settlement-escrow.spec now
   runs in a dedicated browser context signed in as the FC persona (approverEmail) — the only
   principal for whom the clicker-as-approver chain can pass. Actor selection satisfies every
   SoD constraint simultaneously: preparer = correctorEmail (distinct user, FC holds
   ledger.prepare), posting = posterEmail (AC holds ledger.post), session/approver =
   approverEmail (FC holds ledger.approve) — three distinct users, role-space separation true.
   Verbatim comment present exactly: "seed-inherited arrangement pending AP-W2 ledger-chain
   redesign — does not represent production-shape operational authority."
3. tsc clean; no new scan-registerable arrangement (persona users already registered).

## Honestly registered residual texture
- The interim is arrangement-shaped by design: it measures the ratified enumeration's
  execution mechanics, NOT production-shape operational authority — that discharge belongs
  to AP-W2's terminal two-step redesign (launch-gate registered pilot blocker per D4.3).
- ledger.* remain seed-shadow granted (EG-9 cascade) until AP-W2 provisions them per D2 —
  CI green on this flow will be seeded-plane evidence; migrations-only operability of the
  entire money plane is AP-W2 weight exactly as D1 adjudicated.
- Pay-interest/refund forms were already FC-coherent single-persona; no change needed there.

## AP-W2 scope queued for this lane (per D5.2, opens after AP-W1 merge)
financial.approval corrective-delete (first revocation exercise) + ledger.* provisioning
per D2 enumeration + D3 preparer≠approver hardening (trigger extension + action validation)
+ escrow two-step redesign + pairwise-incomplete species census support.

Validate running on PR198 (~20 min). If green: AP-W1 wave complete per amended criteria.

— product-engineer, 2026-12-27
