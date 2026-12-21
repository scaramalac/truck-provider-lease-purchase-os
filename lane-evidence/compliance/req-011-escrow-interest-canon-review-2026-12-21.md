# Compliance canon review — REQ-011 escrow interest overlap repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `2a0f5320` (writer cycle 156)
Artifact under review: `req-011-escrow-interest-repair-2026-12-21.md`

## Verdict: PASS — fully clean; financial-integrity atoms verbatim in dedicated suite

## Independent verification

- Schema claims verbatim: `no_overlapping_escrow_interest_periods` gist exclusion constraint and generated `period_range` daterange column both present in migration 0003 — overlaps impossible to write at any concurrency level, accurate.
- Dedicated suite `escrow-interest-concurrency.test.ts` machine-verified carrying every claimed atom verbatim: FOR UPDATE locking before balance evaluation, idempotency-key-as-source_reference requirement, unique-backstop conflict mapping to idempotency-conflict, **exactly-one-payment for duplicate idempotency keys**, **never-overdraw for independent keys**. Verification anatomy: compressed line citations point within test bodies rather than at `it(` lines — content verified by direct enumeration.
- Arithmetic consistent: crude thin measure now 60; col6≠col7 machine-confirmed.

## Compliance significance — financial-concurrency integrity as crown-jewel-class protection

Escrow interest is driver money: double-payment or overdraw errors are direct financial-harm events with conversion-adjacent legal exposure. The architecture verified here is correct in every layer: schema-level overlap impossibility, row-level FOR UPDATE serialization, idempotency-key discipline making retries safe, and exactly-one-winner plus never-overdraw as adversarially tested invariants. The classification discipline is exactly right and legally literate: "Awaiting legal or professional approval" correctly scopes to the professional review of the interest's legal/financial TREATMENT (tax handling, escrow-law compliance) rather than the overlap mechanics — the mechanics are machine-verified, the treatment awaits professional judgment. This distinction — mechanism-verified vs treatment-pending — is precisely the correct epistemic frame for financial features, and a model for how remediation-spec acceptance probes should separate the two.

## Lane state

REQ queue: 11 of 71 repaired, all clean. Certification binding execution advancing under ratified v2.4.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
