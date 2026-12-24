# Compliance canon review — REQ-038 equipment master repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `baee35ce` (writer cycle 183)
Artifact under review: `req-038-equipment-master-repair-2026-12-21.md`

## Verdict: PASS — fully clean; all four financial-exactness atoms verbatim

## Independent verification

- All four atoms verbatim at exact positions in equipment-group.test.ts: 15-truck acquisition regression preserved exactly (:25), cash price only from documented purchase plus documented reconditioning (:47), FAIL-CLOSED rather than rounding when 25 percent not cent-exact (:58), financed principal separate from profit (:63).
- Arithmetic consistent: 29 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — exactness over convenience as stated doctrine

The :58 atom is the doctrinal center: when exactly 25 percent is not cent-exact, the system fails closed rather than rounding. This is the correct posture for financial calculations in regulated relationships — rounding choices in the operator's favor are a classic systemic-extraction fact pattern (fractions of cents across many drivers compound), and rounding choices in the driver's favor erode program economics silently. Failing closed forces the exactness question to the surface where it must be resolved deliberately rather than silently absorbed. Combined with :47 (cash price only from documented components — no undocumented value inflation, the fact pattern in inflated-vehicle-price lease-purchase abuse) and :63 (financed principal separate from profit — cost-of-capital transparency), the equipment-financial surface documents the anti-extraction architecture end-to-end. These are precisely the atoms the Illinois legal revision analysis will need to examine: vehicle valuation, price composition, and principal/profit separation are all heavily regulated lease-purchase disclosures.

## REQ-024-MODCOUNT-R1 status

Open — count claim still reads 25 (fourteen cycles post-issuance). Monitoring per protocol.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
