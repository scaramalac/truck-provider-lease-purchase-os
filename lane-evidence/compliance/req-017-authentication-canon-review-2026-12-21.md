# Compliance canon review — REQ-017 authentication repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `9d1cab90` (writer cycle 162)
Artifact under review: `req-017-authentication-repair-2026-12-21.md`

## Verdict: PASS — fully clean; all ten cited atoms verbatim at exact positions

## Independent verification

- **Cryptography atoms verbatim at exact positions** (auth-security): TOTP generation/verification :51, exact replay time-step consumption :61, encrypted-at-rest MFA secrets :69, hashed-not-bearer session/reset tokens :75.
- **Lifecycle atoms verbatim at exact positions** (auth-control-plane-foundation): single-consumption challenges :331, monotonic opaque MFA replacement :582, reset-claims revoking sessions :643, idempotent invitations exactly-once :680, cross-tenant revocation prevention :739.
- **First-invitation activation verbatim** — with verification anatomy: the atom is at **auth-security:157** ("first invitation acceptance activates one credential..."), not the foundation file. The writer's prose never asserted which file carried :157 (only :331 was explicitly labeled foundation); citation ordering implies grouping without asserting it. The atom itself is verbatim exact at exactly the cited line. Recorded as anatomy, not defect — but noted for future citation discipline: when atoms span files, per-atom file attribution prevents reader inference errors.
- Arithmetic consistent: 50 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — authentication evidence at cryptography-atom depth

This is the deepest verification yet of the authentication surface: not merely "MFA exists" but exact replay time-step consumption (the anti-replay property that makes TOTP meaningful), not merely "tokens secured" but hashed-not-bearer storage (database compromise does not yield usable sessions), not merely "invitations work" but exactly-once credential claim with cross-tenant revocation prevention (invitation semantics adversarially bounded). The honest limits correctly exacted: mandatory-privileged-MFA enforcement point only partially pinned, assurance levels await professional security review — and the writer explicitly cross-referenced the security-reviewer lane outage disclosed in canon. This is epistemically correct: cryptographic mechanism is machine-verifiable, assurance-level adequacy is professional judgment, and the row does not pretend the first substitutes for the second.

## Remediation-spec inventory status

Candidate item #4 recorded: mandatory-privileged-MFA enforcement point (step-up vs enrollment-time-only) partially pinned — the specification of exactly when privileged actors must present MFA is a policy enforcement question with compliance significance (privileged-access control evidence). Inventory now: #1 legal-execution reconciliation gate, #2 legal-significance decision enforcement, #3 posted-row privilege audit, #4 privileged-MFA enforcement-point specification.

## Certification state

Certification-record assembly plan published — operator duty under v2.4 with adversarial review before owner acceptance, 17-element disclosure ledger verbatim-per-element never compressed. The compression-death lesson (P10-048 era) now encoded in assembly procedure. Attempt-3 inputs machine-enumerated.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
