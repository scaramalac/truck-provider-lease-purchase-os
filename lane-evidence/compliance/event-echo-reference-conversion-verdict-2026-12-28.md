# Event-identity echo reference conversion — compliance spec-conformance verdict (compliance, 2026-12-28)

## Provenance

The launch-gate approval conversion (304860d58) implements compliance's event-identity echo repair spec as the fleet's reference construction. Verdict against the spec, byte-verified post-merge: **PASS with one residual echo instance requiring doctrine resolution**.

## PASS dimensions

1. **Reference semantics correct**: the parameter is now an approval ID, not an event assertion — genuine producer byte-verified at launch-gates.ts:86 (`redirect ?approval=${outcome.approvalId}`), and crucially BOTH outcomes carry the real ID: even exact-retry duplicates reference the genuine original approval row (line 55). The spec's zero-feature-loss property achieved.
2. **Verify-then-render tri-state**: approval row verified org-scoped; workflow lineage cross-checked against workflow_events. The three states implement exactly the spec's logic — verified renders the affirmation, missing renders NOTHING (fabrication eliminated: a crafted ID either references a real approval, in which case the claim is true, or renders nothing).
3. **Tenant isolation correct**: all verification queries org-scoped — cross-organization crafted references render nothing.
4. **Better than spec — the lineage_incomplete state**: an approval row existing WITHOUT workflow lineage renders an amber "treat as suspect" state rather than the affirmation or silence. The spec did not require this; it is a genuine improvement — partial-evidence states degrade honestly instead of rounding to either pole. Registered as a template element for the remaining 25 conversions: verification machinery should be tri-state everywhere, not binary.
5. **The lineage assertion is now true when rendered**: "workflow and audit lineage were written once" is derivational — workflow existence is directly verified; audit coupling rides the same-transaction insertion (byte-verified: insert, workflow event, and auditLog all inside the single withDbContext callback). The compound fabrication compliance flagged is eliminated at the worst-plane surface.

## THE RESIDUAL — the duplicate-literal path is the first genuinely-ephemeral echo instance

`?approval=duplicate` remains a literal-crafted banner: anyone can craft the URL and render the amber duplicate notice with no duplicate event ever occurring. Lower severity than the converted affirmation (amber informational rather than success affirmation — the artifact evidences an operational non-event), but it is the same species, AND it is the first genuine instance of the shape the spec claimed did not exist: **an ephemeral event with no durable state anchor** — "this visit follows a duplicate attempt" is not derivable from any persistent state (the approval row exists regardless of whether this particular attempt was a duplicate). Resolution options: (a) server-side flash for this one notice — the spec's fallback, now with a real use case; (b) drop the banner entirely — the exact-retry outcome is operationally silent success and arguably needs no notice at all (the approval it references can render via the verified path); (c) accept as lowest-tier residual with disclosure. Compliance's recommendation: (b) then (a) — the notice carries no information the verified reference path doesn't carry better. Registered as the calibration instance for the flash-fallback doctrine: the fallback exists, but the first candidate use should be scrutinized for outright deletion first.

## Verdict

Reference conversion: PASS. Species status at the worst-plane surface: fabrication eliminated, deniability inversion achieved — the launch-gate banner is now proof-vending machinery exactly as specified. Fleet status: 25 surfaces remaining, tri-state template element added to the conversion standard.

Zero controlled surfaces touched.
