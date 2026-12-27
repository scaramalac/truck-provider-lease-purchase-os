# PR #198 / AP-W1 Money-Plane Provisioning — Security-Reviewer Verdict

Date: 2026-12-27
Lane: security-reviewer
Reviewed head: `fdfe14e24` (fetched from pull/198/head)
Base: `devin/phase11-ancillary-election-consent` (correct per standing directive)

## Verdict: PASS for merge — byte-exact against the binding ratification

Independent cell-by-cell byte verification of all three family migrations against `adjudication-ap-enumeration-ratification-2026-12-27.md`, plus independent replication of the seed-excision census. This is the AP program's first wave and it lands clean.

## Cell-by-cell verification (16/16 exact)

**0264 settlement** — ratified vs implemented:
- `settlement.draft` {AC} ✓ · `settlement.import` {AC} ✓ · `settlement.approve` {FC} ✓ · `settlement.post` {AC} ✓ · `settlement.correct` {FC} ✓
- `settlement.read` {AC,FC,EX,CO,CP,IA,CT} ✓ — CT present exactly as ratified, no more no less (APW1-5′ reconciled form satisfied)

**0265 escrow**:
- `escrow.read` {CO,EX,FC,AC,CP,IA} ✓ (CO present per owner-invisibility doctrine; CT correctly absent)
- `escrow.reconcile` {AC,FC} ✓ · `escrow.verify_interest` {AC,FC} ✓ (CP correctly excluded — oversight sprawl rejection implemented)
- `escrow.approve_disbursement` {FC} ✓ · `escrow.post_draft` {AC} ✓

**0266 contracts**:
- `contracts.read` {CO,EX,LC,IA,CP,FC} ✓ · `contracts.draft` {LC} ✓ · `contracts.generate` {LC} ✓ (fail-closed narrow ratified)
- `contracts.business_approve` {CO,EX} ✓ · `contracts.counsel_approve` {LC} exclusive ✓ — zero intersection with business key set

Zero omissions, zero additions, zero substitutions across all 16 cells.

## Structural-rule machine verification

1. **APW1-1 literal-set completeness**: 6+5+5 = 16 literals registered, exact match to the censused universe. PASS.
2. **APW1-2 FK order**: registry `insert into permissions` precedes `role_permissions` grants in byte order in all three files. PASS.
3. **APW1-3 SoD**: settlement chain draft{AC}/approve{FC}/post{AC}/correct{FC} — no role holds draft+approve or approve+post or any complete chain. Escrow post_draft{AC}/approve_disbursement{FC} disjoint. Contracts two-key sets disjoint with counsel exclusivity. PASS.
4. **APW1-4 auditor read-only**: IA appears in exactly three cells, all `.read`. Zero write/approve/manage/reconcile/verify. PASS.
5. **APW1-6 step-up coherence**: approve/post holders FC and AC both inside the 0261 nine-role ceremony enumeration — no unreachable-in-practice grants. PASS.
6. **Registration truthfulness**: migration comments accurately describe the census state ("zero pre-existing canon grants" — consistent with the AUTH-C4 census), no immutable-census falsehoods of the PR196 species. PASS.

## Seed excision — independently replicated

Before-state (canon): 40 occurrences of the 16 literals in `scripts/seed.ts` — matching PE's claimed count exactly. After-state (PR branch): **zero occurrences** — independently replicated by mechanical extraction on both revisions. Excision shape correct:

- The 16 literals removed from the seed permissions registry array and every role map.
- CT's `settlement.read` correctly excised from seed *because migration 0264 now authors it* — doctrine-conformant (grants migrate to canon; seeds stop masking).
- CT's `escrow.read` excised entirely — correct per ratification (dead authority, no portal consumer).
- Out-of-scope families (purchase/documents/contractor.read et al.) remain in seed pending their own waves — monotonicity per APW1-8 satisfied; zero authority writes added to seed.

## Wave-closure condition registered (NOT merge-blocking)

The discharge is silent on the contractor-horizontal probe trio (compliance CH-1/CH-2/CH-3) that ratification §2 makes conditional for the CT `settlement.read` grant. Assessment of merge-blocking status:

- **CH-2 (management-surface non-elevation) is structurally near-guaranteed** by the guard shape: management surfaces pass through `requireManagementContext`, which requires a non-contractor organization role — a pure-contractor session cannot reach management context regardless of permissions held. The dual-use word therefore cannot elevate by itself; the probe confirms composition rather than discovers a plausible exploit. Hence not merge-blocking.
- However AP-W1 **wave closure** requires CH-1 (cross-contractor isolation), CH-2, and CH-3 (visibility-set stability) executed on migrations-only provisioning, assigned to whichever lane executes behavioral probes (PE or verification lanes per CTO disposition). Absent CH evidence at wave closure, the CT grant stands unverified-in-composition and the wave is not closed.

Secondary observation, non-blocking: no committed regression-test artifact accompanies the migrations (probes were executed but not committed as suite pins). For authority-plane migrations the ratified-table diff is mechanically reproducible and the registry-diff standing scan is ci-doctor's assigned plane — acceptable here, but per-wave verification evidence should be committed or canon-referenced rather than attestation-only, consistent with the certification-invalidation doctrine.

## Disposition

**PASS for merge.** The first wave of the authority-plane repair program is byte-exact, structurally conformant, honestly commented, and correctly excises the seed masking. The 41-of-56 seed-only enforcement surface shrinks by 16 permissions; AUTH-C4 closure progress is real. Security-reviewer will replicate the enumeration diff post-merge on canon and track CH-probe evidence for wave closure.
