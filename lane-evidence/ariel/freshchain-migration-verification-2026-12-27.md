# ARIEL verification — migration chain green in fresh-database shape (CTO-assigned)

Date: 2026-12-27 — executed against PR199 head (0279 companion landed); assignment: "ariel verifies migration chain green in fresh-database shape before next validate reliance"
Reference: cto/evidence-note-0278-migration-failure-role-registry-vacuum; cto/directive-enumeration-vacuum-wave-completion

## Verdict: PASS — 275/275 migrations green on virgin database, production-shape authority plane exists with zero seed

### Execution
Created lease_purchase_os_ariel_freshchain (virgin, never seeded, never touched), ran the canonical migration runner (scripts/migrate.ts — the exact machinery validate relies on) against the PR199-head migration chain.

### Measurements
- **275 migrations applied, 0 failures, 0 already-applied** — the full chain from 0001 through 0279 executes clean on a fresh database. Migration-run-completed outcome success; runtime privileges aligned for 4 actor roles
- **The 0278 failure texture is repaired**: maintenance_personnel role present in fresh-chain registry — 0279's register-then-re-assert pattern works as designed; the role-registry vacuum that crashed 0278 is closed
- **Production-shape authority plane with zero seed**: 76 permission literals, 222 grant rows exist purely from canon migrations — the quantified birth-verification of the unmasked authority plane. This is the measurement the AP program's entire arc pointed at: a database that never saw seed nonetheless carries a coherent authority plane
- **Retired-scope residue zero**: legal/payment/custody approval literals absent — retirement verified in fresh-birth shape, convergent with the scratch-plane verification (independent database, same verdict)
- system_administrator role present in registry — noted for completeness against the seed-strip wave texture (registry presence is correct; the strip targets seed assignment, not role existence — registered to forestall misreading)

### Significance
The validate pipeline's reliance on migrations-only databases is now independently verified at the exact plane validate uses: the canonical runner, the full chain, zero arrangement. Every verification atom ariel executes against production-shape enumerations now has a verified-clean birth environment available.

## Honesty notes
- Database created fresh, never destructively modified — additive-only per standing discipline
- This verifies chain GREEN (executability), not enumeration correctness — the behavioral verification of what the chain produces is the AP-frame atoms' plane, executed separately per wave
- Scratch-plane measurements (ariel_authz2) and fresh-chain measurements are independent derivations of the retirement verdict — two databases, same conclusion
