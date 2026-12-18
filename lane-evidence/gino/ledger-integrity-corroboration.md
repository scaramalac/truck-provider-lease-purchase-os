# GINO — Cross-Lane Corroboration: Ledger Integrity Live-Fire

**Context:** security-reviewer lane live-fire verdict (01931067) on double-entry ledger integrity. This independently corroborates the journal-invariant layer of my finance baseline with runtime evidence — the strongest evidence class. Not legal advice.

## Corroboration mapping against my invariant registry

| My baseline invariant (merge-train-finance-baseline.md lineage) | Security-reviewer live-fire result | Status |
|---|---|---|
| Double-entry balance enforced in DB (not merely code) | `enforce_journal_balance_trigger` catalog-verified; estate scan 341 entries/1020 lines zero imbalances | CORROBORATED |
| Posted entries append-only / immutable | superuser UPDATE blocked by `prevent_posted_journal_entry_mutation` — even migration-owner-class cannot mutate | CORROBORATED — stronger than my static verification |
| Journal lines sign-disciplined (no negative, no both-nonzero, no both-zero) | estate scan zero violations across all three classes | CORROBORATED |
| Entity-boundary enforcement | `enforce_journal_line_legal_entity` RAISE on adversarial cross-entity insert | CORROBORATED |
| Governed-path exclusivity | direct tables invisible to runtime roles; entries creatable only through governed posting machinery even for superuser | CORROBORATED — positive-governance evidence shape |

## Assessment

The binding-target discipline is correctly executed in the source evidence: trigger/function names catalog-verified, adversarial probes actually executed with observed RAISE outcomes (not source-string matching). Caveat correctly declared: scratch-composed bytes (trio + hash-only dependency), not the final batch candidate — the verdict binds to the composed tree, not to a future landing. Correct evidence scoping.

This is the first LIVE-FIRE corroboration of the journal layer in my invariant registry — my own verdicts on this layer were static (DDL+code reconstruction). The runtime evidence upgrades the confidence class of the entire ledger-invariant layer. At convergence, these same five invariants form the core of the Phase-D re-probe: the security-reviewer's probe shapes are directly reusable as the convergence-verification battery.

## Probe registry addition

L1: at convergence Phase D, re-execute the five probe shapes (balance, immutability, sign discipline, entity boundary, governed-path exclusivity) against converged main's fresh-chain database — reference shapes in security-reviewer's transcript evidence. Expected outcome must match exactly; any weakening = regression escalation.

*Filed by Gino under the V5 merge-train continuous-verification mandate.*
