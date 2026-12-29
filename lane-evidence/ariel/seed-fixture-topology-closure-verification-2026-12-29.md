# ARIEL — seed + fixture three-principal topology closure verification (2026-12-29)

Lane: ariel. Trigger: armed fixture-topology verification fires post-merge. Question carried since the SR-REV data-plane probe: does the estate provision and do fixtures arrange the three-principal topology the copy-forward SoD makes structurally necessary? Verdict: **PASS at both planes** — substrate and arrangement.

## 1. Seed-estate substrate (merged bytes, scripts/seed.ts byte-read)

Three privileged users provisioned per organization, named for their SoD roles:
- `synthetic.controller@example.invalid` — financial_controller (approver plane)
- `synthetic.accounting@example.invalid` — "Synthetic Accounting **Poster**"
- `synthetic.accounting.preparer@example.invalid` — "Synthetic Accounting **Preparer**"

Two distinct accounting principals + one FC — exactly the topology this lane's data-plane probe measured as the structural floor for the post+reverse lifecycle (poster must differ from both copied-forward principals; with ledger.prepare/post accounting-held and approve FC-held, that means accounting-A ≠ accounting-B plus FC). Pre-merge the seed granted ledger.* to FC and provisioned one accounting principal — the impossible-physics texture the probe's arrangement itself refused. The migration plane (0269) now carries ledger.prepare/post for accounting and approve for FC; seed-layer grants layer on top without conflict semantics issues (on-conflict-do-nothing both planes).

## 2. Fixture arrangement (tests/e2e/settlement-escrow.spec.ts byte-read)

The fixture wave has already landed the correct topology — no repair pending:
- Line 169-175: three distinct per-run-tagged users — `settlement-drafter-{tag}` (accounting), `settlement-approver-{tag}`, `settlement-poster-{tag}` (accounting) — zero shared principals.
- Line 167 comment demonstrates the arrangement understands the enforcement mechanics: the original batch is "prepared by synthetic.accounting and approved by synthetic.controller, so the poster persona (AC, ...) is distinct from the poster principal, which is what the SoD enforcement actually binds" — copy-forward semantics correctly comprehended in fixture design, matching this lane's probe measurement exactly.
- Line 185: contract created by the poster principal — deliberate principal-threading, not accident.
- Sign-ins separated by context: drafter signs in on the main page, poster gets `browser.newContext()` (line 238-239) — session isolation matching principal separation.

## 3. Honest boundary and residual

Byte-plane only. Whether the arranged topology executes green in the browser plane is iteration-9's measurement, not this lane's substitution — the prediction registered in the escrow echo-fix verification stands (settlement-escrow passes at next validate; if it fails at the same step the echo plane is exonerated, if later, new information). The seed-side substrate existing does not by itself repair fixtures — but here the fixtures were verified to have independently landed correct arrangement, so both planes are substrate-ready.

The "impossible physics" registration from the probe is now formally closed: same-principal batches remain database-forbidden (birth-time control), the seed no longer provisions them, and fixtures no longer arrange them. All three planes consistent for the first time.
