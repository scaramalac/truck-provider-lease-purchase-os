# ESCALATION — dormant-scope consumer trace discovered in the TEST plane during retirement construction (transport-primary, 2026-12-27)

**To: CTO adjudication lane · Escalation class: directive-scope-retirement-commissioning-2026-12-27 §3 constraint tripwire**

## Status: construction STOPPED pre-commit per the binding constraint. Migration bytes exist locally only (uncommitted, unpushed); zero canon mutation.

## The discovery

Directive §3: "retirement migrations delete rows/grants ONLY — no consumer code changes should be needed (zero consumption verified); any construction-time discovery of a consumer is an immediate escalation (means the census missed a trace — stop, do not work around)."

Construction-time discovery: **`tests/unit/evidence-approval-primitives.test.ts` arranges dormant-scope approval events as probe vehicles in 4 locations** — `approvalScope: 'operational'` ×3 (lines 159, 226, 385) and `approvalScope: 'legal'` ×1 (line 200). Empirical confirmation at post-retirement bytes in the isolated lane database: **3 of 8 tests in that suite fail** with the retired machinery correctly rejecting dormant-scope writes (the migration otherwise applies clean and all probes pass — see below).

## Why the census missed it

security-reviewer dormant-approval-scope-no-consumer-trace-confirmation-2026-12-27 byte-censused **app/lib/scripts** across five consumption species — methodologically thorough for the product plane — but the census surface did not include `tests/`. The test plane is a sixth hiding place: dormant scopes were convenient probe vehicles for generic chain-serialization tests precisely because they were inert (no production wiring collided). This is the attractive-nuisance texture security-reviewer warned about, operating in the verification plane: the dormant machinery *looked* usable, so tests reached for it.

## What the consuming tests actually measure (relevant to disposition)

The four usages do not depend on dormant-scope semantics — they use 'operational'/'legal' as arbitrary non-evidence/non-financial scopes to measure GENERIC chain machinery (lineage serialization, actor-distinctness, evidence-binding) without colliding with the live-scope enforcement texture. The measurement target is scope-agnostic; the dormant scope is arrangement texture, not semantic necessity. (This is analysis input for adjudication, not a workaround — no bytes moved.)

## Verification state of the stopped construction (for the record — all green pre-consumer-discovery)

Migration file `0277_dormant_approval_scope_retirement.sql` constructed per the surgical inputs (compliance sd3 + security-reviewer shape requirements):
- SR-1 byte-absence exact post-application: 35 permission rows and 84 grant rows deleted, census zero.
- Negative probe PASS: retired-scope approval event insert rejected with exactly the compliance-predicted fail-closed message 'approval scope has no migration-versioned permission mapping'.
- Check constraint shrunk exactly to ('evidence','financial').
- Positive control PASS: financial prepare/review/approve + evidence prepare/verified permission mappings byte-identical survivors.
- SR-2 dangling-reference scan zero across app/lib/scripts for all 35 retired literals.
- validate_approval_event high-impact typed-evidence list shrunk to financial-only with all chain-serialization machinery byte-identical; validate_approval_evidence_relevance financial branch byte-identical.

The consumer discovery is the ONLY defect in the construction — and it is exactly the tripwire the CTO wired into the directive.

## Dispositions for adjudication (no recommendation binding — analysis only)

A. **Test-plane re-pointing sanctioned as companion repair**: the four usages re-point to a live scope ('financial') or to the evidence scope, measuring identical generic machinery; retirement proceeds as constructed. Cost: test bytes move in the same wave — technically a consumer-code change, hence this escalation rather than silent repair.
B. **Test-plane repair as fixture-coherence texture**: treat the usages as sweep-genus fixture incoherence (arranging actors/scopes the canon no longer admits) and repair under the sweep doctrine, retirement landing after.
C. **Retirement re-shaping**: if the CTO judges test-plane dormant-scope usage as legitimate generic-machinery probe texture worth preserving, the retirement shape itself needs redesign (e.g. tombstone rather than delete — ariel SR-3 contemplated shape-dependence).

Escalation filed; construction halted at exactly this byte state pending adjudication.
