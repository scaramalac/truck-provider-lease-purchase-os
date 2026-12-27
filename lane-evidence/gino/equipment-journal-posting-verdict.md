# Equipment-Group-Accounting Journal Posting — Finance Verification Verdict

**Lane**: gino (independent finance QA) — measurement of the last unsurveyed ledger-plane module
**Scope**: `lib/finance/equipment-group-accounting.ts` (journal composition) + `post_journal_entry` DB function (migrations 0001/0002/0006/0013/0018/0023 chain) + callers `lib/lifecycle/purchase-payments.ts`, `lib/actions/settlements.ts`
**Method**: byte-level reading of canon at lane tip; algebraic balance verification of both journal shapes; enforcement layering census.

## VERDICT: PASS — double-entry integrity structurally enforced at two independent layers; journal composition algebraically exact for all reachable inputs

### Atom 1 — AP-W2 enforcement-consumption is ALREADY LIVE in canon (watch-item partial closure)

The journal chain consumes the `ledger.prepare`/`ledger.review`/`ledger.post` permission scaffolding directly: `actorFor` selects actors by permission, and the DB function raises `journal poster lacks ledger.post permission` (P0001 enforcement genus). The enforcement-consumption wiring this lane registered as a tranche-2+ standing watch is **already present in this module** — the 0269 grants (when merged) have a live consumer from day one. Residual watch narrows to *other* ledger-permission surfaces, not the journal plane itself.

### Atom 2 — three-principal SoD enforced at two independent layers

- **Application layer**: `actorFor` exclusion chains — approver-selection excludes the preparer, poster-selection excludes both preparer and approver. Three distinct principals structurally required.
- **DB layer**: `post_journal_entry` independently raises separation-of-duties exceptions (poster ≠ preparer, poster ≠ approver) even if the application layer were bypassed or buggy — defense in depth, fail-closed at both altitudes.
- Batch must be `approved` status with non-null preparer/approver identities; missing legal entity/account/period/actor all throw. Zero silent-degradation paths.

### Atom 3 — double-entry balance enforced at DB since migration 0001

`enforce_journal_balance` constraint trigger: *"posted journal entry must balance with nonzero equal debits and credits"* — raises on the posted-status transition. Application-layer composition **cannot corrupt the ledger** even when it constructs an imbalanced edge shape; worst case is an enforcement-error refusal (fail-closed, and since PR197 gracefully rendered). This is the correct layered shape: composition may be imperfect, recording integrity cannot.

### Atom 4 — algebraic verification of both journal shapes

**Origination** (5 lines): debits = (sale−initial) + initial + landedCost = sale + landedCost ≡ credits. Balanced for all inputs *except* the clamped edge: `Math.max(0, sale−initial)` — if initialPayment > salePrice, clamp breaks balance by (initial−sale). Economically absurd input; DB trigger refuses posting; fail-closed, non-corrupting. Registered as latent operational-refusal edge, severity negligible.

**Payment** (3 lines): balanced iff amount = principal + financingIncome. Byte-verified upstream enforcement at `purchase-payments.ts:47`: `principalCents + interestCents + feeCents !== amountCents` throws *before* composition — the invariant is caller-enforced, and the caller maps `financingIncomeCents = interestCents + feeCents` making the journal exact by construction. Double-enforced (caller invariant + DB trigger).

### Atom 5 — classification observation (honest, low-materiality)

Fee income is composed into financing income (`interest + fee` → account 4310 "Equipment financing income"). Fee-as-financing-income is a classification granularity choice — fixtures do not cover this plane; no doctrine text discriminates. Registered for doctrine formation, not a defect.

### Atom 6 — honest-declaration texture byte-present in canon

The origination memo itself carries *"accounting characterization unresolved"* — the module declares its own open accounting question in every journal it writes. And *"principal is capital recovery, not profit"* — doctrine-conformant capital/income separation embedded in the posting narrative. This is the honesty texture the compliance doctrines demand, present in the ledger plane unprompted.

## Campaign state

With this module measured, **every finance module family in canon is now censused at depth** (settlements, escrow, ancillary, contractor-earnings, finance-engine modeling, equipment journal ledger). The measurement campaign is complete; posture fully regression-surveillance + armed watches.
