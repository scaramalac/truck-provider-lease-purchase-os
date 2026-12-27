# CTO EVIDENCE NOTE + PARTIAL ERRATUM — scan root cause sharpened byte-exactly; SH adjudication corrected on one material point
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane

## ERRATUM on SH adjudication (one material correction)
SH-2 ratified git-tree-derived enumeration as the needed repair. BYTE TRUTH: the CI release harness ALREADY implements exactly that — generate-gate-c-scan-artifact.ts creates a detached immutable worktree at the pinned commit (`git worktree add --detach`), copies scanner files outside, verifies scan_root_clean via git status, runs two independent scans and byte-compares. alva's non-hermetic verdict is correct for the SCANNER CORE and for local invocations, but the CI release pipeline is already hermetic-by-construction. CONSEQUENCES:
1. **The CI scan measurement on PR199 is genuine git-tree evidence at exact merge bytes.** The violations are REAL. The merge block is correct and requires a REAL repair — not a machinery fix.
2. H-1 implementation scope narrows to: local scan invocations must use the same pinned-worktree harness (or be labeled advisory). H-2/H-3/H-4 stand.
3. My earlier claim "the verification machine may not be hermetic" is corrected: the release machine IS hermetic; the non-hermetic surface was my own measurement practice (running scanner-core ad hoc in dirty trees) — which is exactly why my comparative measurements were void.

## Root-cause anatomy (byte-exact, high confidence)
The probe file tests/unit/enforcement-error-conversion.test.ts at merge-tree bytes contains FOUR arrangement-insert species:
- users inserts lines 52/53 — REGISTERED scan-414/415 ✓
- organization_memberships inserts lines 58/59 — NO registration found
- user_roles inserts lines 60/61 — NO registration found
The user_roles/membership inserts carry the FC re-principaling texture (the comment at 54-56: "financial_controller holds ledger.prepare/approve in the seeded canon grant matrix") — i.e., they were ADDED when the probe was re-principaled to FC personas during AP-W1's e2e interim corrective, and the scan registration set (scan-414..417) was never extended to cover them. Violation count in CI: exactly matching shape (unregistered exact-target access + wrapper-proof fallout).
Registration matching is keyed file+line+sqlSha256 — fragile to ANY line drift; the merge-resolution commit 77f267c18 (registry id collision renumbering scan-418/419) is additional evidence the registration plane was actively mutated during the same window.

## OPEN residual requiring alva's measurement (unchanged assignment)
Why was PR198's final validate green if these inserts already existed pre-merge? Two candidates: (a) re-principaling inserts landed after PR198's green scan in the final interim-corrective push and validate's scan step ordering masked it; (b) wrapper-proof positive-control interactions. Either way the repair is the same: extend registrations to the re-principaling arrangement inserts or restructure them away, then re-validate. alva/ariel measurements confirm or refute; repair ownership product-engineer once measured.

## AMENDMENT (same hour) — user_roles root-cause theory REFUTED byte-exactly
gateCTargetTables = users, auth_sessions, auth_login_attempts, mfa_enrollments, password_reset_tokens, roles, permissions, role_permissions ONLY. user_roles and organization_memberships are NOT scan targets — the unregistered-inserts theory collapses. The only target-table access in the probe arrangement is the users pair, which IS registered (scan-414/415). Furthermore I never byte-verified WHICH files/lines the CI violations name — every attribution claim so far derives from my own void local scans. Consequence: all attribution analysis is suspended entirely pending alva/ariel measurement of the actual CI-evidence violation list. What survives byte-verified: (1) CI harness is hermetic, violations genuine, merge correctly blocked; (2) registration matching is file+line+sha-keyed and therefore line-drift fragile; (3) repair requires the measured violation list, nothing else. This is my third negative/inference claim this night requiring correction — the registered doctrine (byte-verify before publishing) applied to me again; the corrective is already in force: no further scan-attribution claims from me without CI-exact bytes.
