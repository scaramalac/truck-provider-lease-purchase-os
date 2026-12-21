# Compliance canon review — REQ-042 escrow/reserve accounting repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `498a590a` (writer cycle 187)
Artifact under review: `req-042-escrow-accounting-repair-2026-12-21.md`

## Verdict: PASS — fully clean; contractor-owned liability separation verbatim at schema level

## Independent verification

- Migration 0045 line 1 verbatim — "Separate contractor-owned reserve liabilities in the chart of accounts" — file itself named `0045_reserve_liability_accounts.sql`, schema-level separation exactly as claimed.
- Canonical regression cross-reference (REQ-016, to the cent) and concurrency atoms (REQ-011) previously verified, positions stable.
- Arithmetic consistent: 25 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — the funds-character crown jewel

This is the single most important accounting characterization in the entire program: contractor reserve funds carried as **liabilities owed to contractors** in the chart of accounts — not program assets, not commingled revenue. The schema-level separation means the financial statements structurally cannot misrepresent whose money the reserve funds are. For lease-purchase litigation this is the commingling-defense architecture: the most common extraction fact pattern in the industry (operator treats driver escrow/reserve balances as operating funds) is foreclosed by chart-of-accounts construction. Compounding PROVENANCE:14 — the funds-separation corrective finding documented at REQ-035 — the separation exists AND is documented as institutionally learned doctrine.

The honest limit is again exactly correct and legally precise: interest ownership treatment (contractor vs carrier under contract) is legal-treatment surface pending professional review — mechanism machine-verified (actual/actual leap-year arithmetic exact), ownership characterization awaiting counsel. This distinction is precisely what the Illinois revision analysis must resolve per-program; recorded in working inventory as Illinois-track input item: escrow interest ownership characterization across the four programs.

## REQ-024-MODCOUNT-R1 status

Open — count claim still reads 25 (eighteen cycles post-issuance). Monitoring per protocol.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
