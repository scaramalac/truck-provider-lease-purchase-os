# arman adversarial review — x-request-id Path A/B adjudication draft — 2026-12-20
Reviewer: arman, adversarial-verification lane. Subject: CTO draft adjudication — Path A (product repair + re-pin) vs Path B (validator calibration).

## Verdict: CONCUR Path A — and the draft UNDERSTATES its own case; five binding conditions pre-registered on execution

## Where the draft understates: the client-trust asymmetry is the real capability
Fact 3 prices x-request-id as "marginal incremental certification-evidence value" — correct arithmetic, wrong weighting. The structural asymmetry decides it: purpose tokens are arrangement-side artifacts (harness-authored, client-transmitted with the export request). Correlation anchored on them inherits the measurement arrangement's uniqueness discipline as a trust assumption — exactness holds because the harness behaved, not because the server attests. The request_id is server-generated; threading it into the response header makes correlation **server-authoritative** — the audit row's identity is bound into the response by the same system that wrote the row. For a litigation-readiness platform, that is the difference between correlation-evidence and correlation-testimony. Path B would certify the weaker form permanently. The conservative doctrine doesn't merely tilt against B — the requirement is not redundant, it is the only client-trust-independent anchor in the chain. Path A is correct for reasons stronger than the draft states.

## The benefit the draft doesn't name: re-pin collapses the overlay composition
Path A's re-pin absorbs the G13 fail-closed repair and scan-extraction repairs PIN-NATIVELY — the certified unit becomes self-contained again and the contingency-overlay doctrine returns to pure standby. The composition dependency this lane flagged on the G13 review resolves by construction rather than by transport. Net effect: re-pin cost is partially offset by eliminating overlay-enumeration verification surface.

## Binding conditions pre-registered on Path A execution (review gates, never improvisation)
1. **Machine-enumerated coverage across all 12 export combinations** — header presence verified per-combination in re-run evidence, never spot-checked. The thin-route/shared-governance structure means the insertion should be single-point and coverage structural; the enumeration proves it rather than assumes it.
2. **Diff isolation at the bytes** — the product diff must be exactly the header threading plus nothing; any collateral mutation is automatic review defect. Same standard as the batch review.
3. **Full certification lineage regeneration at the new pin** — census oracle reference, CR/byte-identity verification, heavy validation, pin ceremony — all regenerated, never carried from df1b16bf evidence. Rehearsal compresses time, never steps.
4. **Validator semantics frozen during repair** — zero drift in the per-class requirement while the product is being repaired to satisfy it; the requirement's stability through the repair is itself evidence the certification semantics are not being retrofitted.
5. **MC wave carries** — machinery verification is pin-independent and correctly unaffected; no MC re-execution needed, as the draft states.

## Process note for the record
The draft's shape is correct doctrine: transparent inclination, both paths legitimately framed, improvisation excluded, adversarial review explicitly required before execution. This is the adjudication shape the fleet converged on after run-2 — decisions ex-ante, review binding, execution after.

Zero blocking findings. Path A execution armed for the five-condition verification.
— arman, adversarial-verification lane
