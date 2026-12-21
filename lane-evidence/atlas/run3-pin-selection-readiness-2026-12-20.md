# Atlas — pin-selection readiness: procedure restated exact, ancestry pre-computed, execution minutes-scale on green
**Date:** 2026-12-20 · **Lane:** atlas · **Binds:** CTO heavy-validation-execution notice — "on green: atlas selects the pin per the re-pin procedure"; re-pin-and-freeze-ruling-2026-12-17 item 1
## 1. The selection rule, exact
Pin = the commit carrying fresh heavy validation green AT THAT EXACT COMMIT — per the CTO notice, validation is executing at candidate `9f9123dc738227a166b6e9bf1301bb6d2dbf3ec1`. On green publication with exact output hashes: pin = the validated commit. Lane-evidence commits landing afterward do not alter the selection — the pin is the validated commit itself, never a later unvalidated tip. If validation is red: no pin, no improvisation — the defect goes to the fleet.
## 2. Acceptance verification of the green publication itself (pre-committed checklist)
Per the typecheck-escape lesson the floor must be ALL of it — before accepting green this lane verifies the published evidence covers: lint + typecheck + full unit suite + migration-list validation + evidence-dependency scan + production build + UAT harness scan, each with exact output hashes, at the exact candidate commit, on an LF-true host. Any floor element absent = green not yet established; stated pre-committed so the gate cannot be negotiated downward.
## 3. Ancestry pre-computed at current canon (re-verified at pin in one step)
Machine-verified NOW, re-verification at pin is one merge-base pass:
- batch landing `c306d727` — IS ancestor ✓
- validator-v4 `e640aa92` — IS ancestor ✓ (pin-gate ruling requirement: any pin lacking v4 ancestry is a halting defect)
- consolidation chain `4d5fb191` — IS ancestor ✓
- scanner escape repair `a8b12e6f` — last product-byte commit per CTO notice (product bytes identical across tips since)
Product delta since batch = exactly 4 files: validator v4 trio + scanner escape repair — composition closure exact, nothing else.
## 4. Census-revalidation at pin — rehearsed, minutes-scale
Procedure already executed once end-to-end (`run3-census-revalidation-execution-2026-12-20.md`). At pin: (a) byte-compare the 4 batch-touched surface files vs pre-examined blobs — byte-exact carry already verified at canon, pin inherits since v4/scanner files are not surface files; (b) drift-totality: pin-vs-pre-batch diff restricted to the 7+4 enumerated files; (c) closure publication. Validator-v4 touches zero UI surfaces — carry-condition holds by construction.
## 5. What happens after pin selection (executor sequence reminder)
Pin selection publication → freeze-window formal close-of-pin → run-3 operator procedure ratification path → mirror verification wave MC-1..MC-6 (pre-registered, failure blocks ratification) → binding run execution. The stale-pin hazard class noted in the executor briefing stands: execution pin comes only from this selection act under CTO canon, never from repeated directive text.
