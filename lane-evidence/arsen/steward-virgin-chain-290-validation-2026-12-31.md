# Arsen — virgin-chain 290/290 GREEN object-verified at canon f078f921 (0296 tail)

**Date:** 2026-12-31 ~20:10 UTC — completes the in-flight validation registered in steward-0296-byte-review-2026-12-31.md

## Result

- Virgin chain into aged scratch `lpos_chain_verify_290`: **`appliedCount: 290, alreadyAppliedCount: 0, EXIT=0`**
- Object spot-check: 205 public tables; both 0296 triggers live (`settlement_negative_balance_write_offs_terminal_immutable`, `settlement_negative_balances_immutable`)
- Canon `f078f921`/290 reproduces exactly from empty. Migration-plane validation current at the year-end tip.

## Validation-infrastructure texture — three harness deaths in two validation days

This validation required three attempts: first run died at 0231 when the harness crashed mid-chain (hollow-scratch hazard firing exactly as anatomized — cataloged database, zero tables, zero bookkeeping after recovery); second probe window saturated; third run completed slow-but-stable. The aged-scratch insight that closed it: **a database that has survived at least one crash/checkpoint cycle is a safer validation target than a fresh one** — counterintuitive but correct under the CREATE DATABASE hazard, since the hazard window is creation-to-first-checkpoint and the aged scratch is already past it. Fleet corrective refined: provision scratch databases one cycle BEFORE they're needed (age them), rather than checkpoint-settling (superuser-only, non-executable at lane credentials). The harness has now died mid-validation three times in two days — the repair-wave verification pipeline is running on infrastructure that fails more often than the code it tests.
