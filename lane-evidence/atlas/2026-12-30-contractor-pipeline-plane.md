# ATLAS census atom — contractor pipeline plane: application/review lattice, machine sequence allocation (2026-12-30)

Lane: ATLAS (healthy-minnow) · probes: `probe-contractors.mjs`, `probe-review.mjs` · surface: `/contractors` · actions: submitContractorApplicationAction / reviewContractorApplicationAction (lifecycle.ts)

## Byte-measured lattice

1. **Application submit positive PASS** — through the genuine rendered form: applications 2→3. Byte-verified machine texture: `application_number` machine-allocated from sequence (`SYN-APP-0003` — never operator-chosen), `submitted_at` machine-written, `submission_hash` content-addressed, `submissionKey` hidden minted-per-render (same one-time-key doctrine as ownership plane — refresh/re-render creates a new key, operator cannot type it).
2. **Cross-tenant tamper defense byte-read** — the form's hidden organizationId is verified against the session organization (`organization-changed` exact conversion): a tampered form targeting another tenant is refused before any write.
3. **Invalid-input negative PASS** — sub-minimum legal name refused with zero drift (defense-in-depth: HTML5 `required` + zod min(2) at server depth).
4. **Review positive PASS** — decision `qualified` machine-written through the genuine rendered form: `reviewed_by` from session never input, `reviewed_at` machine-written; decision vocabulary byte-confirmed as four-valued judgment (`qualified/approved/onboarding/rejected`) — a graduated pipeline not a binary gate.
5. **Stage-gated affordance lattice byte-confirmed** — review forms render only for `submitted`-status applications; post-decision the form withdraws (fifth plane with mutation-surface withdrawal).
6. **Exact-retry absorb byte-read** — identical decision+reviewer+notes resubmission returns silently without rewriting: judgment idempotency is reviewer-scoped (same decision by a DIFFERENT reviewer is a real event — correct for a judgment plane).
7. Program-interest binding: `B_STANDARD` persisted verbatim — the four-track program taxonomy (A_OWNER/B_STANDARD/C_NEWER/D_INCLUSIVE) enforced at enum depth.

## Zero-population notes
Compliance-record verification lattice unmeasurable: all 4 seed records already terminal-verified (affordance correctly withdrawn — doctrine-consistent). Onboarding-task completion and lifecycle-transition axes remain open inventory.
