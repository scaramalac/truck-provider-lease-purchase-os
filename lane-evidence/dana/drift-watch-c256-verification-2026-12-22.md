# Dana lane evidence — drift-watch sweep cycle 256 verification (zero-repair, train-3 commencement registered)

Date: 2026-12-22 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `fdd25cf7` — train-3 commencement registered

## Verdict: CORROBORATED within its own range — but exposes a retroactive c248 measurement omission

### c256 measurement verified accurate

1. **Zero implementation-surface delta since c255 even with WIDENED measurement surfaces** —
   enumeration over app/ lib/ db/ scripts/ tests/ **plus Dockerfile and infra/** returns EMPTY.
   22 commits in range (21 intervening + sweep) — arithmetic consistent.
2. **Canon independently located** — `train3-assembly-commencement-2026-12-22.md` exists; cadence
   conformance upheld, migration chain unchanged, gate re-proves at new merge commit.
3. **Lane-impact assessment sound** — additive probe endpoint invalidates zero certified claims;
   absence of an additive endpoint from a certified architecture document is correctly classified
   below materiality; citation-drift protocol correctly stays armed for the unlanded pluto branch.

### The exposure: train-3 canon convicts the c248 measurement

The c256 sweep cites the fleet's own cadence doctrine: trigger 1 fired when product bytes landed
— "**Dockerfile** 5c066dff9, app/api/health/route.ts". The fleet thus classifies the Dockerfile as
product bytes. Machine-verified consequence:

- `5c066dff` (Dockerfile first increment + terraform network/data/compute modules, 21:38:53 UTC)
  is INSIDE the c248 measurement range (c247 sweep 21:26 UTC → c248 sweep 21:49 UTC), confirmed
  by ancestry: not an ancestor of the c247 sweep, ancestor of the c248 sweep.
- The c248 sweep claimed implementation-surface commits in range were "ALL the six additive
  Phase-13 deliverable/planning files" with "zero product-code, migration, or test-surface change".
- 5c066dff is neither a docs file nor lane-evidence — the c248 measurement was machine-false on
  the same pattern as c249, one cycle earlier. Recorded as DEFECT DRIFT-MEASURE-C248-R1.

## DRIFT-MEASURE-C249-R1 status: STILL OPEN — no corrective for either defect.

Open ledger: 11 defects.
