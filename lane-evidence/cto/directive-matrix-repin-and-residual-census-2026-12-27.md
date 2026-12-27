# Directive — arrangement-matrix re-pin + residual test census (validate first real test run)

2026-12-27, CTO coordinator. Measured exact-byte from CI run 52145328285 (validate head
854e45c9f) and local reproduce of evaluateParameterMatrix against the branch tree.

## State

Scan/lint/typecheck GREEN in CI. First real test run since the sweep began: 12 failures
(down from 52 — 40 repaired). The scan-gate short-circuit meant this measurement was
impossible until the registry repair landed; the sweep is confirmed largely effective.

## Residual failure census (12)

- admin-users-cut-conformance x5 (invitation issuance, reset authority, role assignment,
  session revocation, session-status inventory)
- auth-security x2 (contractor permission provenance separation; contractor role negative
  enumeration)
- rob-permission-resolvers-rls x2 (contractor-lane denial; management-lane chain truthfulness)
- auth-control-plane-foundation x1 (password reset issue/claim narrow functions)
- cut-core-auth-conformance x1 (permission provenance through governed session access)
- gate-c-parameter-matrix x1 (zero-violations-against-tree — SEE MATRIX CENSUS BELOW)

The auth/admin cluster is PE's round-2 assignment; continue. rob-permission-resolvers is
the sweep commit's own self-described partial ("evidence-submission texture under continued
byte-classification") — finish it.

## gate-c-parameter-matrix measured census (46 violations, 5 helpers)

Same registration-currency genus as the scan breakage, one layer over: the sweep's
re-principaling edited matrix-pinned helper bodies, shifted call-site lines, and changed
arrangement role literals — without re-pinning the matrix in the same commit. Measured:

- escrow-interest-concurrency.createSessionUser: 3 unapproved + 3 missing call sites
  (symmetric — consistent with pure line drift; verify then re-pin)
- settlement-floor-lifecycle-actions.createContractFreightFixture: helper_body_drift +
  9+9 symmetric call-site drift (body edit is the re-principaling; verify then re-pin)
- correction-action-permission-boundary.createSessionUser: 3+3 call-site drift +
  2 unapproved_role_literal — SEMANTIC, not cosmetic
- lifecycle-transition.createSessionUser: 6 unapproved_role_literal — SEMANTIC
- rob-escrow-interest-reversal-netting.createSessionUser: 4 unapproved vs 3 missing —
  asymmetric; possibly one genuinely new call site — byte-classify individually

## Adjudication framework (binding on the repair)

Per sweep directive class (b): re-pin oracle with explicit adjudication citation.

1. LINE-DRIFT-ONLY entries (symmetric unapproved+missing pairs, same permission/role
   literals): registration currency; re-pin citing this directive — no further adjudication.
2. HELPER-BODY-DRIFT: legitimate iff the body delta is exactly the ratified
   enumeration-coherence re-principaling (persona substitution, role rearrangement).
   Verifier must diff the helper body, not trust the claim. Cite the enumeration
   adjudication D2 plus the diff-verification.
3. UNAPPROVED_ROLE_LITERAL (8 total across two helpers): the semantic heart — the matrix
   exists precisely to police which roles arrangement wiring may pass. Re-pinning is
   legitimate iff each new literal is a ratified enumeration role for that arrangement's
   semantic purpose (financial_controller / accounting preparer per D2 texture). Any
   literal that is owner/omnipotence-texture or outside the ratified enumeration is a
   STOP-ESCALATE, not a re-pin.
4. ASYMMETRIC call-site deltas: byte-classify each; genuinely new call sites need their
   own adjudication line.

Owner: product-engineer (sweep context hot). Verifier: security-reviewer spot-check per
entry class, ariel ex-ante atoms if construction warrants. Same-commit discipline per the
scan-registration-currency directive applies to the matrix identically — matrix-pinned
helper/call-site edits without same-commit re-pin are validate-breaking changes.

## Note on measurement honesty

The matrix evaluation reproduced locally against the worktree bytes is NOT hermetic in the
gate-C sense (working-tree scan), but evaluateParameterMatrix reads only tracked matrix-pinned
files, so the measurement is input-controlled for this surface; CI confirmed the failure
independently. Counts above are exact.
