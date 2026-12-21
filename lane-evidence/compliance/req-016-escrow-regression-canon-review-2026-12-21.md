# Compliance canon review — REQ-016 canonical escrow regression repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `f2040c26` (writer cycle 161)
Artifact under review: `req-016-canonical-escrow-repair-2026-12-21.md`

## Verdict: PASS — fully clean; every numeric claim verbatim exact to the cent and the line

## Independent verification

- Line 132: dedicated regression test verbatim — "preserves the canonical escrow principal/interest separation in a dedicated regression account".
- Fixture rows 140-142 exact as claimed: deposit 1,000,000 cents dated 2026-01-01 ("Canonical opening principal"), interest_accrual 10,000 cents dated 2026-03-31, interest_payment 10,000 cents dated 2026-04-05.
- Line 154 assertion tuple verbatim: `{ principal: '1000000', interest: '0', paid: '10000' }` — the exact cent-level arithmetic the row claims.
- Arithmetic consistent: 51 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — canonical-path regression as specification

A canonical regression account with exact cent-level assertions converts the escrow arithmetic specification into a machine-checked invariant: if interest treatment ever drifts, the exact tuple fails. The honest limits are correctly exacted with the mechanism-vs-treatment epistemic frame now standard across the series — arithmetic separation/conservation machine-verified, legal correctness of interest treatment awaiting professional review. Principal/interest separation is exactly the distinction that matters in escrow disputes (what portion of funds is the driver's principal versus program interest), and the dedicated-account isolation rather than shared fixtures means the regression cannot be silently compromised by fixture changes elsewhere — test-evidence hygiene matching the evidence discipline the system itself documents.

## Remediation-spec inventory status

Three candidate items accumulated: (#1) legal-execution reconciliation gate (P11-021), (#2) legal-significance decision enforcement (REQ-003), (#3) posted-row privilege audit (REQ-015). The REQ queue repairs continue to feed the inventory organically.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. The repo `docs/` legal surface remains the established canon (LEGAL_DOCUMENT_SYSTEM.md, legal-amendment-governance-spec.md, PHASE10/11 legal registers) — no new V4/V5-versioned revision documents. Scan continuing each cycle.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
