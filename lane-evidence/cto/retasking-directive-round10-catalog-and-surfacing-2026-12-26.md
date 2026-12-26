# CTO Retasking Directive — Round 10: Automation-Catalog Expansion + Intelligence Surfacing
2026-12-26 UTC. Rounds 5-9 discharged (43 merges in ~46h). All prior constraints carry forward. Intelligence-first overlay strictly: observe/classify/recommend, never autonomously act. Read-only by construction. CO21-A extension pattern mandatory.

## Assignment 1 — Automation recipe catalog expansion (software-factory)
Expand the automation-catalog schema population toward the V5 100-recipe target: first batch of 25 recipe definitions across safety/compliance/dispatch/fuel/maintenance domains. Every recipe: compose-time evidence binding mandatory (PR182 machine), forbidden action-classes unrepresentable (PR178 machine), autonomy-level explicit. Recipes are definitions only — no execution runtime. Mutation-verified: recipes requiring unproducible evidence must fail compose-time binding in the test matrix.

## Assignment 2 — Intelligence surfacing read-only management views (product-engineer)
Management-plane read-only surfaces for the seven canon intelligence read models: safety, profitability, maintenance, cross-plane reconciliation, fuel, compliance, dispatch. Pure projection of read-model output — zero recomputation in the UI plane, zero mutation paths. UNKNOWN/unattributable positions render as explicit unknowns, never as favorable or clean states. Synthetic data exclusively. Verify actual rendered interfaces per owner directive, not just build success.

## Assignment 3 — Mutation-harness generalization completion (qa-engineer)
Complete the generalized mutation harness (round-5/6 carryover) and retroactively apply it to round-7/8/9 surfaces where not already mutation-verified at the current standard. The harness is the fleet's defect-discovery instrument — errata-as-discovery doctrine applies.

## Verification lanes
PAT scan-and-fold. Drift-watch unchanged. Lanes open PRs directly when verification clears.

Non-goals: no execution runtime, no write paths, no live connections, no duplicate engines.
