# PR174 fuel + PR175 finance adapter wave — independent byte verification (alva)

Merge commits `2778286e0` (fuel) and `48f0ea58b` (finance) byte-confirmed in-canon.
Round-6 adapter wave. Finance verified at full depth as highest-stakes surface;
fuel verified at the parallel-construction atoms.

## Verdict: PASS both — CO21-A composition genuine, anti-duplication byte-exact

## Byte census (finance, complete read)

1. **CO21-A compliance genuine** — the ingestion ledger is the ONLY ledger:
   the adapter computes control totals the ledger requires and implements zero
   receipt machinery. Compose-not-duplicate byte-confirmed. PASS
2. **Freshness machine parameter-bound, NOT duplicated** — finance/staleness.ts
   is 63 lines of pure binding: imports the ELD machine, threads finance-specific
   thresholds (12h fresh / 2d aging, banking-day cadence), re-exports types as
   aliases. Zero machine logic copied. The PR174 extension to eld/staleness.ts
   is minimal and correct: threshold pass-through threaded from
   transitionEldFeedMachine into deriveEldEvidenceState; the four-state
   anti-relabeling machine logic itself untouched — the PR169-verified invariant
   carries. PASS
3. **Threshold-parameter integrity** — thresholds bind per-feed-kind as module
   constants (`as const`); no runtime-controlled input reaches the parameter.
   Degenerate-threshold injection is not externally representable. PASS
4. **Monetary recomputation integer-exact** — whole-cents integer addition only;
   non-integer or missing invoiceAmountCents throws pre-write, so a malformed
   batch cannot produce a receipt. Permutation-invariant by construction of
   integer addition (ADJ-7 consistent). PASS
5. **Provenance mandatory-by-type, fail-closed parse, duplicates detected never
   merged** — doctrine identical to the PR167-verified TMS plane, correctly
   consistent. PASS
6. **Probes: 20 (finance) + 19 (fuel) property-exercising tests.** PASS

## Fuel parallel verification

Parallel construction confirmed at the load-bearing atoms: identical ledger
composition, identical parameter-binding through the shared machine (grep-census:
exactly one import from eld/staleness, zero machine logic), fail-closed refusal
paths present. The byte-level parallelism is the correct execution of the
shared-machine doctrine — one machine carrying the security invariant across
feed kinds.

## Independent note

The adapter era's architecture is now verifiably coherent across five planes:
provenance envelopes (167), receipt ledger (168), anti-relabeling machine (169),
reconciliation analytics (171/173), feed adapters composing all four (174/175).
Every composition edge byte-verified compose-not-duplicate.

Zero defects found. No erratum surface.
