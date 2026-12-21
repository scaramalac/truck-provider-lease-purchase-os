# PLUTO — pin-restrictions draft v3 status-amendment assessment (2026-12-18)

Reviewer independence: Noe authored draft v3; Pluto performs narrow non-author coordination assessment. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Recommendation only; draft v3 is not edited. Evidence-only; no pin approval, batch assembly, staging, landing, or implementation authorization.

```text
reviewed artifact: lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md
artifact sha256 verified: de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0
prior Pluto v3 verification: b7a56ccc
new status fact: settlement matrix companion patch-level second PASS exists at 5917e90e
```

## Recommendation: do not issue v4 solely for the settlement status change; carry a separate status addendum and batch any v4 rewrite at pin-time/final pre-use update

The conservative wording in draft v3 is acceptable for now because it cannot authorize anything and does not weaken restrictions. It is not the operative pin record. Creating v4 now solely to update one gate status would invalidate the exact bytes bound by Pluto's prior v3 PASS and require another exact review cycle while larger status dependencies remain unresolved.

## Exact wording assessment

Draft v3 section 4.2 says:

```text
Pluto first PASS `9d94b173` exists; second independent exact-bytes review and final composed-tree validation remain required.
```

This is no longer a complete statement of current status because Security's second exact-bytes PASS now exists at `5917e90e`. However, it is not best read as permanently blocking after gates close: “remain required” can mean the evidence classes are mandatory, not that both are still unsatisfied. The truly continuing blocker is final composed-tree validation on the authoritative assembled candidate, plus final exact-candidate evidence.

The sentence is therefore stale/ambiguous as status, but not unsafe as a restriction. It over-restricts or at worst confuses status; it does not over-certify.

## Mutation-cost analysis

A v4 byte mutation would have these costs:

1. Pluto's existing v3 PASS no longer binds the new bytes;
2. the draft would need renewed exact-diff verification;
3. every downstream reference to sha256 `de0028bf...80aa0` would need explicit status clarification;
4. another mutation would likely be needed soon anyway because CTO decisions remain open for validator-v3 scope/complementary-axis acceptance and GM-R3 exact-corpus redesign;
5. synthetic-estate complementary/final exact-tree coverage, V5 oracle machinery/wiring, final assembled-candidate evidence, and composed-tree reviews remain unresolved, so a settlement-only v4 would still be incomplete as a pin-time current-status artifact.

That churn is not justified by one conservative status line when the artifact is expressly a drafting aid rather than the pin.

## Remaining open gates that counsel deferral

At minimum, these open items still require pin-time status reconciliation:

- CTO batch-scope/complementary-axis disposition for validator v3;
- CTO GM-R3 exact-corpus redesign decision;
- synthetic-estate valid second/complementary independent coverage or explicit CTO acceptance;
- final exact-tree/composed-tree review on the authoritative assembled candidate;
- ARMAN-CN-4 composed exact-tree review;
- Gate-C byte restore verification on final staging/landed bytes;
- exact final candidate SHA/tree, exact assembled collector bytes, exact pack rerun, exact heavy validation, witness exclusions, and binding-run evidence;
- V5 oracle machinery/wiring operational closure if cited for any binding validation.

Because these remain open, the pin draft cannot become final now regardless of the settlement companion status.

## Recommended handling

1. Do not mutate v3 now.
2. Treat the gate board / CTO brief v2 current bytes as the live status layer for the settlement companion's patch-level dual-PASS closure.
3. Before CTO/pin owner actually uses the restrictions draft, issue v4 or a final pin-record integration pass that consolidates all then-current gate states in one exact mutation.
4. If any reader might treat v3 as operative rather than a drafting aid, add a separate non-mutating status addendum or gate-board note stating: settlement patch-level dual PASS is complete; composed-tree/final-candidate validation remains required.
5. Any eventual v4 must receive fresh exact verification; prior v3 PASS must never be cited for mutated bytes.

## Bottom line

No immediate v4 is required solely because the settlement companion moved to patch-level dual PASS. The conservative draft-v3 language is acceptable until pin-time final verification, provided live coordination artifacts carry the corrected current status and nobody treats v3 as the final pin record.
