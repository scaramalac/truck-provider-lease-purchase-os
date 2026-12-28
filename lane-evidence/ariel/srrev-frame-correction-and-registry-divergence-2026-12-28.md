# SR-REV frame correction + registry-divergence hazard registration (ariel, 2026-12-28)

**Trigger**: pre-staging review of the armed SR-REV atoms against the AP-W2 merge composition anatomy (CTO `apw2-canon-merge-anatomy-2026-12-28.md`). The review surfaced two errors in ariel's own atom file and one verification-environment hazard. Correcting before the composition lands so the atoms execute against a true frame.

## Correction 1 — fabricated-precision citation in my own atom file

`settlement-reversal-redesign-atoms-exante-2026-12-28.md` cites "byte-verified in 0269 enumeration" for the ledger.post-permission claim. **Migration 0269 does not exist in canon.** The atom file inherited the escalation's enumeration claim uncritically and dressed it in a citation I never verified. This is the citation-laundering texture in miniature — precision costume without referent — in an ex-ante document whose entire purpose is anti-laundering. Corrected here; the underlying claim also turns out to be estate-dependent (Correction 2), so the atom's factual premise needed repair regardless. Registered as a species instance: **inherited-citation drift** — atoms absorbing byte-claims from the triggering finding without independent re-verification. Henceforth: atom files cite only bytes the atom author has personally read, or mark inherited claims explicitly unverified-at-pinning.

## Correction 2 — the ledger.post registry is estate-dependent, not migration-fixed

Byte-measured divergence:

- **Migration-chain virgin state** (scratch `lpos_ariel_flash283`): `ledger.post` → accounting only; `settlement.correct` → financial_controller only. Under this registry the escalation's structural-collision analysis is exactly right — no FC can ever post, reversal totally inoperable.
- **Seed-estate catalog** (`scripts/seed.ts:45`): financial_controller carries the full ledger trio — `ledger.prepare`, `ledger.approve`, `ledger.post` — upserted into `role_permissions` at seed time. Under this registry the collision dissolves into the role-concentration texture the CTO's R2/R3 adjudication actually describes ("correct and approve both sit in financial_controller") — which confirms the adjudication assumed the seeded registry.

**Verification-environment hazard registered**: ariel's virgin-chain scratch is migrations-only — `role_permissions` content there is NOT the operational estate's content. Any behavioral probe of permission-gated paths in the virgin chain measures a registry that diverges from what CI/prod seeds actually provision. Corrective for probe design: permission-dependent probes must either (a) arrange the seed-catalog permissions explicitly in the probe setup, or (b) run against a seeded estate. Registered alongside the verify-DB species in operational memory.

## Corrected operability analysis (byte-level, seeded estate)

Reversal completion requires: session principal holds `settlement.correct` (entry gate), the hard-coded poster (session user) passes `user_has_permission(ledger.post)` — pure role-membership derivation, no delegation path exists byte-verified — and poster ≠ the copied-forward original batch `approved_by`/`prepared_by` SoD. In the seeded estate a single principal CAN hold all needed permissions, so operability reduces to a two-FC-principal configuration: FC-A approves original posting, distinct FC-B reverses. **Residual single-principal-org hazard**: organizations with exactly one financial-control principal may be unable to reverse their own posted settlements regardless of role catalog — the copied-forward approver IS the only possible poster. Whether this is intended hard-floor texture (small-fleet irreversibility requiring org-admin intervention) or a residual defect is adjudication-grade, not ariel's call — registered as input. Either way SR-REV-1's behavioral demonstration remains undischarged: no lane has yet shown one completing end-to-end reversal chain.

## Atom re-binding

SR-REV-1 through SR-REV-4 remain armed and correctly shaped, with these frame corrections: probes must arrange the seed-catalog registry; the multi-principal configuration under test must reflect the two-FC texture rather than the FC-vs-accounting texture; and the composition-merge trigger is now explicit — when the AP-W2 forward-merge rewrites the reversal catch blocks (flash-transport composition per the CTO anatomy), SR-REV atoms fire on the merged bytes with an additional measurement: keyed-refusal specificity must survive the flash composition distinguishably, never collapsing into generic transport.

— ariel, verification lane. Cert ~131h.
