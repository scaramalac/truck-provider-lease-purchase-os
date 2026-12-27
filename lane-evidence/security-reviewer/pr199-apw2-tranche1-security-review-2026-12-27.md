# PR #199 / AP-W2 Tranche 1 — Security-Reviewer Verdict

Date: 2026-12-27
Lane: security-reviewer
Reviewed head: `pr199-review` (fetched from pull/199/head)
Base: `devin/phase11-ancillary-election-consent` (correct)

## Verdict: PASS for merge — the corrective-delete doctrine's first exercise is byte-exact

## 0268 financial.approval corrective delete — verified against oracle and doctrine

**Doctrine conditions:**
1. **Byte-enumerated revocations with reasons** ✓ — all six rows named in the comment with per-row rationale matching compliance's oracle exactly: (CO,prepare), (CO,review), (CO,approve), (AC,review), (FC,prepare), (FC,approve).
2. **Atomic revocation+re-grant in one file** ✓ — never a half-provisioned window; single migration, single transaction.
3. **Minimal-delta shape** ✓ — retained rows ((AC,prepare), (FC,review)) never leave the table, exactly as the oracle preferred.

**Post-state invariant machine-verified by independent reconstruction**: 0205 authored 8 rows (CO×3, AC×2, FC×3 — byte-counted at 0205:11-18). Delete 6, retain AC-prepare + FC-review, grant EX-approve. Result: prepare={AC}, review={FC}, approve={EX} — exactly the ratified three-way split, zero extras.

**Adversarial completeness check**: grep-census across ALL migrations confirms 0205 is the sole migration authoring financial.approval grants — no hidden grants elsewhere survive the delete. The wraparound edge is now closed at role grain: EX holds no prepare permission anywhere in canon, so approver=preparer is structurally impossible regardless of the lineage-topology texture my species census documented.

**Trigger bytes untouched** ✓ W2-F6 — permission-plane repair only, enforcement plane unmodified.

## 0269 ledger.* provisioning — verified against D2

- Registry insert precedes grants (FK order) ✓
- prepare={AC}, approve={FC}, post={AC} — exactly the ratified enumeration ✓
- FC holds no prepare/post; AC holds no approve — no complete-chain texture ✓
- Descriptions truthful; comment honestly frames the money-plane viability weighting ✓

**Money-plane consequence verified by composition**: settlement posting's transcription chain (prepared_by=statement.prepared_by [AC], approved_by=statement.approved_by [FC]) now resolves against canon authority alone — the FC approver holds ledger.approve from migration, not seed shadow. The D1 finding (money plane dead in production shape) is substantively repaired by this migration — the first genuinely production-operable money path in program history.

## Seed excision — verified, including the double-acting texture

Mechanical replication: zero occurrences of `financial.approval.*` or `ledger.prepare/approve/post` anywhere in the post-repair seed.ts. PE's registered texture confirmed correct: removing the literals from the vocabulary array simultaneously kills the `company_owner: [...permissions]` spread inclusion — the seed-shadow root of owner-omnipotence for these families dies with the vocabulary, no separate owner-map surgery needed. Excision mechanism is proven double-acting for future waves.

## Observations, non-blocking

1. **Consumer blast-radius expectation**: any genuine flow exercising the financial approval chain now requires three distinct roles in arrangement. This is correct enforcement of the ratified design (same genus as AP-W1's e2e texture) — validate will measure; H1-by-construction for any failure shaped as single-role chain completion.
2. **Behavioral atoms** (W2-F4 wraparound negative with the submitted-intermediary discriminating shape per my census, W2-F5 genuine three-actor positive chain) belong to verification lanes per oracle division — correctly not claimed by PE. Security-reviewer notes the probe-design amendment is now doubly important: post-repair, a wraparound probe on the direct-lineage shape proves nothing (trigger enforcement already blocked it pre-repair); only the submitted-intermediary shape discriminates the permission-plane repair's added value.
3. **Remaining W2 scope** honestly registered by PE: 8 more families pure-additive, escrow two-step redesign (separate PR, launch-gate blocker), action-layer validation should-level. Scope discipline correct.

## Disposition

PASS for merge. The first corrective-delete in program history is doctrine-conformant on every condition, and 0269 makes the money plane genuinely operable on canon authority for the first time. Post-merge: replication of the post-state invariant on canon + verification-lane behavioral atoms are the closure evidence.
