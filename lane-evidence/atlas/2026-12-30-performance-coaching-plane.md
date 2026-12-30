# ATLAS census atom — performance coaching plan plane (2026-12-30)

Lane: ATLAS (healthy-minnow) · probe: `scratch/atlas-census/probe-coaching.mjs` · server: localhost:3137 · surface: `/performance/snapshots/[snapshotId]` coaching-authoring form

## Positive axes — byte-confirmed through genuine rendered UI (owner principal, TOTP login)
1. **voluntary_business_development plan POST PASS** — redirect `200->/performance/snapshots/85c130cf…;push`; plans byte-side **1→2**
2. **legally_required_corrective_action plan POST PASS** — same redirect; plans **2→3**
3. Byte detail both rows: correct `plan_classification` machine-persisted verbatim, `status=open` default, **`responsible_reviewer_user_id` machine-written from session** (5b944563…) — reviewer identity is never a client input, mirroring the approver-identity doctrine on the policy plane. All six evidentiary fields (identified issue, evidence summary, applicable standard, corrective action, target date) persisted.

## STRUCTURAL FINDING — the compliance-authority guard is unreachable dead code (byte-provable lattice mismatch)
`createPerformanceCoachingPlanAction` gates `legally_required_corrective_action` on roles ∈ {company_owner, executive_management, compliance} (performance.ts:44), emitting the exact doctrine key `legally-required-coaching-needs-compliance-authority` on failure. But byte-side:
```
select distinct role_code from role_permissions where permission_code='performance.coach'
→ company_owner | compliance | executive_management   — the IDENTICAL set
```
Every principal holding `performance.coach` at all automatically satisfies the compliance-authority guard. **The anti-algorithmic-firing doctrine key can never fire for any user in any configuration** — the guard is correct code against an impossible lattice position. Two adjudication readings: (a) coaching authority is intended to extend beyond the compliance triad (e.g. safety_manager, fleet operations) and the permission grant is the defect; or (b) the guard is vestigial and the key should be removed. The doctrine intent — legal-consequence classification requiring human compliance authority — is only meaningful if SOME coach-holder lacks it, so (a) is the doctrine-faithful reading. Census framing: same genus as the conversion-key keys-that-never-fire findings elsewhere, but at lattice depth rather than wiring depth.

## Lattice texture byte-read
- Dispute negative lattice present in the same module (lines 108–116): `dispute-reference-not-found` exact conversion key for missing snapshot/metric/event references — reference-integrity validation precedes any write.
- Coaching lifecycle vocabulary: `status` free-text-typed with default `open`, `completion_evidence`/`follow_up_review`/`measured_improvement` columns present — closure-plane surface (`updatePerformanceCoachingPlanAction`) uncensused, queued.

## Harness note
Zero infrastructure incidents this measurement; owner login + TOTP rotation stable.
