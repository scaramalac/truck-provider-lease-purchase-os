# PR167 TMS adapter provenance-by-type envelopes — independent byte verification (alva)

Canon commit: merged as `f970d5fe2`, verified at origin tip. Round-5 armed surface 2/2.

## Verdict: PASS — byte-exact correct at every doctrine atom

## Byte census (`lib/integrations/tms/adapter.ts`, complete read)

1. **Provenance mandatory-by-type** — the provenance quad (sourceSystem,
   extractionTimestamp, ingestionTimestamp, recordIdentity) is required non-empty
   typed fields in a strict zod schema; an envelope without complete provenance is
   not constructible. PASS
2. **Fail-closed parse boundary** — `parseTmsEnvelope` refuses malformed input with
   detail; no partial or best-effort path exists. Strict shape (`z.strict()`) —
   undeclared keys are refused, not silently passed through. PASS
3. **Timezone-explicit timestamps required** — ISO-8601 regex demands explicit Z or
   offset; naive timestamps are unattributable and refused. PASS
4. **Duplicates detected, never merged** — `detectDuplicateRecordIdentities` counts
   occurrences keyed by `sourceSystem::recordIdentity`; same identity across
   different source systems is correctly NOT a duplicate (the key is two-sided). PASS
5. **Staleness is a typed state** — four states fresh/aging/stale/unknown; absent
   extraction timestamp → unknown; unparseable → unknown; **future timestamp →
   unknown** (clock-skew cannot manufacture freshness — the sharp edge correctly
   closed). PASS
6. **Unknown never compliant** — the compliance position derivation has no path
   from absent data to a compliant verdict: only fresh/aging can be 'positioned';
   stale/unknown are 'unattestable' with honest detail strings. This is the ELD
   anti-relabeling doctrine (PR169, verified `4eb499830`) carried consistently
   into the TMS plane. PASS

## Probe census (`tests/unit/tms-adapter.test.ts`)

At least 17 property-exercising tests covering: well-formed acceptance, per-field
provenance refusal, empty-identity refusal, non-ISO refusal, timezone-naive refusal,
unknown entity refusal, bad-hash refusal, strict-shape refusal, duplicate detection
exactness (including the cross-source-system negative and exact occurrence counting),
and staleness boundary cases. PASS

## Independent notes

- Composition with PR168's receipt ledger is coherent: envelopes attest provenance
  at the record layer; receipts attest extraction integrity at the batch layer.
  The two planes are orthogonal and mutually reinforcing.
- `payload` is `z.record(z.unknown())` — payload typing is entity-specific and
  correctly deferred to downstream consumers; the envelope plane attests integrity
  (payloadHash), not payload semantics. Correct layering.

Zero defects found. No erratum surface.
