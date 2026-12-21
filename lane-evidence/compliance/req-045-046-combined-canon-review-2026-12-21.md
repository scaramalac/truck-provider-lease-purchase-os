# Compliance canon review — REQ-045 supplemental insurance + REQ-046 Indiana relocation repairs

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commits: writer cycles 190-191 (through `5a326ea8b`)
Artifacts under review: `req-045-supplemental-insurance-repair-2026-12-21.md`, `req-046-indiana-relocation-repair-2026-12-21.md`

## Verdict: PASS both — fully clean; all atoms verbatim at exact positions

## Independent verification — REQ-045

- All three atoms verbatim in ancillary-services.test.ts: pass-through government fees/premiums separated from commercial profit (:33), mathematically correct target-margin DENOMINATOR rather than markup (:62), double-counting prevention (:106).
- Arithmetic consistent: 22 thin rows after REQ-045; col6≠col7 machine-confirmed.

## Independent verification — REQ-046

- Migration 0046 positions verbatim: file literally named `0046_supplemental_ifta_insurance_relocation.sql`; synthetic/modeling-only header at :2 ("All rows remain synthetic/modeling records"); activation-gate dependency explicit at :3 ("until insurer, licensing, counsel, tax, and management activation gates are satisfied"); jurisdiction CHECK-exact enumeration at :144 — `check (jurisdiction in ('Illinois','Indiana','Federal','Multi-state'))`.
- col6≠col7 machine-confirmed for both rows.

## Compliance significance — REQ-046 is the most Illinois-relevant surface yet

**Direct Illinois-track input**: the system already contains an Indiana/Illinois relocation foundation with jurisdiction-scoped rows, and the CHECK enumeration at :144 means jurisdictional tagging is schema-exact — every relocation-checklist row carries exactly one of Illinois/Indiana/Federal/Multi-state, no free-text jurisdiction ambiguity. Three findings material to the V5/V4 analysis:

1. **The relocation surface is activation-gated at five independent gates** (insurer, licensing, counsel, tax, management) — jurisdictional transition cannot happen piecemeal; the gate structure treats relocation as the legally consequential event it is.
2. **"Historical Illinois agreements not globally replaced"** — the corrective record preserves Illinois-executed agreements as Illinois-governed even under relocation. This is the correct choice-of-law posture: existing contracts remain governed by their execution jurisdiction; relocation does not retroactively migrate them. Exactly the non-retroactivity doctrine (REQ-035) applied at jurisdictional scope.
3. **The V5/V4 documents, when they arrive, will operate within this schema**: Illinois-jurisdiction rows already exist as a schema-enumerated category — the revision analysis can map document changes to jurisdiction-tagged checklist machinery rather than operating in a vacuum.

REQ-045's margin-denominator atom (:62) deserves emphasis as a quiet crown jewel: using target-margin denominator rather than markup is a classic pricing-error class — confusing the two systematically overcharges. The test pins correctness, and the writer correctly identified it as notable.

## REQ-024-MODCOUNT-R1 status

Open — count claim still reads 25 (twenty-one cycles post-issuance). Monitoring per protocol.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle — but the REQ-046 surface confirms the schema is already Illinois-aware. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
