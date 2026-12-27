# ARIEL ex-ante pre-commitment — signing-ceremony pin-vacuity verification atoms

Date: 2026-12-27 — committed BEFORE fixture construction (round-12) and BEFORE first render verification
Reference: lane-evidence/avatar/signing-ceremony-exante-pin-oracle-2026-12-27.md (P1–P8)

## The unclaimed surface

Avatar pre-committed the pin oracle (positive verification: pins must pass). Alva pre-noted machine-verifiable atoms (P2 hash byte-match, P5 intent-array sorted-match, typed-name sha256). Both verify that green means correct. **Unclaimed: verifying that red is reachable** — the pins' non-vacuity. A pin that cannot fail is not evidence; it is decoration. This is ariel's native axis (mutation/vacuity discipline), complementary not duplicative — same structure as PR186 where release-tester filed PASS and ariel added the missing mutation axis.

## Pre-committed atoms (executed when fixture lands, against first verified render)

**Atom-α — P2 anti-vacuity**: corrupt one hex character in the rendered document hash (or flip one bit in the DB-row hash of a scratch copy). P2 must flip red. If the hash mismatch is undetected, P2 is shape-check-only and its green discharge is vacuous — defect registered against the verification, not the product.

**Atom-β — P3 anti-vacuity**: mutate the contractor recipient row to status 'signed' in scratch before any signing action. The pre-signing render must flip from amber-truthful to red-defect — i.e., P3 must be capable of catching favorable-render contamination. If the pill is static copy rather than DB-bound, the mutation is invisible and P3's green is vacuous.

**Atom-γ — P7 direct behavioral probe**: owner-session request against the contractor signing URL; contractor-session cross-check for management chrome. Executable directly when fixture exists. Authorization boundary behavioral, matching the authorization-census texture forming in round-11.

**Atom-δ — contamination-path negative control**: attempt hand-insertion of a signing session row bypassing `createEmbeddedSigningSession` validation in scratch. If the service path's validation is correctly constructed, hand-insertion either fails constraint validation or produces a render distinguishable from the path-created fixture. This atom guards the anti-contamination doctrine itself: the claim that hand-insertion bypasses validation is currently a static-analysis inference, not a behavioral measurement. Ariel converts it to one.

## Discipline notes

- Mutations executed in scratch only; never against canon fixture bytes.
- Botched mutations register as instrument errors, not evidence — standing doctrine.
- If pins discharge green before ariel executes these atoms, the green is valid-but-incomplete; atoms α/β/δ upgrade it to mutation-verified. Non-blocking complementarity.
- Scope: atoms cover pin-vacuity only. No claim on render aesthetics, provider-integration correctness, or production e-sign vendor behavior.
