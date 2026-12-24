# Compliance canon review — REQ-066 Equipment Group portfolio analytics repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `15cb7589a` (writer cycle 242)
Artifact under review: `req-066-portfolio-analytics-repair-2026-12-21.md`

## Verdict: PASS — clean; truthful-mathematics atoms verbatim at exact positions

## Independent verification

- All probed atoms verbatim in tests/unit/equipment-group.test.ts: unsold partial-batch trucks in inventory without phantom collections (:163), deferred installments moved to end of term (:175), **null rather than arbitrary IRR when no valid sign-changing solution (:250)**, early payoff never financing income or profit (:240).
- Arithmetic consistent: 1 thin row remains; col6≠col7 machine-confirmed.

## Compliance significance — incalculable renders as incalculable

The null-IRR atom is the epistemic-discipline crown jewel of the analytics surface: when cash flows have no valid sign-changing solution, the system returns null rather than manufacturing an arbitrary IRR. This is the same doctrine as REQ-051 KPI insufficient-data, now verified at the financial-mathematics layer — the system refuses to fabricate precision it does not have. For an in-house financing program, fabricated-IRR presentation is precisely the kind of figure that could mislead management capital allocation or misrepresent program economics to contractors or regulators. The phantom-collections atom (:163) compounds it: unsold inventory never generates fictional installment income. Early payoff never financing income (:240) closes the last fabrication vector. Financial analytics that cannot lie — the doctrine now verified at three independent layers (KPI, settlement negative-truthfulness, portfolio mathematics).

## REQ-024/061/064 defect status

All three measurement-discipline defects open. Monitoring per protocol.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1, REQ-061-SPECCOUNT-R1, REQ-064-CENTUNIT-R1 (all open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
