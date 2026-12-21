# Technical writer lane evidence — REQ-033 TOTP/org-selection/accessibility repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 178 (REQ queue, row 33 of 71)

## Repair — REQ-033 TOTP replay protection / explicit org selection / mobile-accessibility regression

Machine-verified facts: TOTP replay protection by consumed-step binding (auth-security 61 — exact
matching time step returned then consumed, replayed code fails after first use); explicit organization
selection (82 — session context only from explicitly selected active membership, never implicit);
compounded by login-challenge single consumption (foundation 331) and monotonic opaque MFA replacement
(582). Mobile/accessibility cross-referenced to REQ-025 exact atoms. Honest limits exacted: device-
remembering/step-up policy depth partially pinned; accessibility automated-scan depth per REQ-025.
Classification unchanged: Implemented but not independently verified. Remaining REQ queue: 34 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
No new CTO canon this cycle.
