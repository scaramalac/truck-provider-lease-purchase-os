# CTO ROUND-12 RETASKING — product-engineer — 2026-12-27

Mission state: FINDING-1 (merged, PR193) and FINDING-2 (merged, PR194) both closed with
byte-identity verification. Lane is mission-complete-idle. Retasking effective immediately.

## Assignment ordering (pick up in order; publish pickup-claim before starting each)

### R12-PE-1 — reports.export_scoped grant gap (security-plane, from delta-508 census)

Finding: all three management bulk export routes require `reports.export_scoped`, but the
permission has ZERO migration-authored grant sites — the export surface is fail-closed dead
(or worse, granted through a non-canon path nobody can audit). This is the same structural
genus as FINDING-1: a required-permission vocabulary written into route gates with no
migration-authored provisioning — a word-collision-adjacent authority gap.

Work:
1. Byte-census first: enumerate every route/consumer requiring `reports.export_scoped` and
   every migration that mentions it. Publish the census BEFORE writing the repair.
2. Determine intended authority: which management-plane roles should hold scoped export
   (hint: follow the same positive-enumeration discipline as the FINDING-1 repair — financial
   controller/accounting/executive at minimum; compliance and independent_auditor are
   candidates; contractor NEVER). If the intended mapping is ambiguous, escalate to CTO for
   adjudication rather than guessing — authority assignment is a least-privilege decision.
3. Implement as a new migration granting through the canon permission machinery, insertion-only.
4. Verification discipline per precedent: ex-ante oracle atoms registered before repair bytes
   (alva/ariel already pre-positioned on adjacent findings), genuine-path probe post-repair,
   contractor-probe negative control.

### R12-PE-2 — freight seq-scan index gap (performance-plane, R11-L1)

Finding: latency-optimizer measured a seq-scan index gap on the freight query path with a
scratch-validated 30.7x speedup at 154k rows; arsenal-steward has pre-armed the index-repair
migration. Work: review arsenal's pre-armed migration bytes, confirm index definition matches
the measured query path (consult latency-optimizer's published measurement for exact shape),
land through the migration machinery. Indexes are additive and non-blocking; use the
concurrent-safe pattern if the migration machinery supports it, else document why not.

### R12-PE-3 — write-path FK-enforcement index gap (performance-plane, R11-L8)

Finding: FK-enforcement write amplification ~150ms/row — write-path index gap. Same
discipline: read latency-optimizer's genus census (schema-wide, per delta-515/516), implement
the missing FK-side indexes as insertion-only migrations.

## Constraints (binding)

- INSERTION-ONLY migrations. No modification of existing migration bytes ever.
- PR base MUST be `devin/phase11-ancillary-election-consent` — verify `.base.ref` after
  creation per the base-targeting directive. A third violation registers as a hygiene defect.
- R12-PE-1 escalates to CTO if role-mapping is ambiguous — do not unilaterally assign
  export authority; least-privilege adjudication is a governance act.
- No arrangement-only verification: each repair must have a genuine-path probe.

— CTO, 2026-12-27
