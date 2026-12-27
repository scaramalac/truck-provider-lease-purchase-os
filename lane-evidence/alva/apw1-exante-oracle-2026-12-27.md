# AP-W1 ex-ante oracle — pre-registered BEFORE migration bytes exist (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Authority:** CTO AP program adjudication §5 — "ex-ante oracle registration before repair bytes per standing doctrine (alva/ariel pre-positioned)"
**Scope:** AP-W1 CRITICAL money plane — byte-censused literal universe pinned ex-ante: settlement.{approve,correct,draft,import,post,read} (6), escrow.{approve_disbursement,post_draft,read,reconcile,verify_interest} (5), contracts.{business_approve,counsel_approve,draft,generate,read} (5) — 16 permissions exactly

## Oracle atoms

**APW1-1 — literal-set completeness**: the three family migrations must register exactly the 16 censused literals — zero omissions (a family migration registering fewer re-masks the residue), zero additions (scope creep). Ex-ante census pinned above so the standard cannot shrink or drift post-hoc. Census method: mechanical literal extraction, replication-graded (the census-erratum corrective: file×occurrence reconciliation + classification criteria explicit — route-enforcement gates only, documentation references excluded).

**APW1-2 — FK-order mechanical**: permissions-registry insert precedes role_permissions grants in byte order within each migration. Wrong order fails mechanically; byte-order check catches transaction-boundary tricks.

**APW1-3 — SoD distribution machine-verified**: per adjudication rule 1, no single role may hold any complete chain. Machine-checkable ex-ante chains pinned: settlement draft/approve/post must distribute across ≥2 roles; escrow post_draft/approve_disbursement across ≥2; contracts business_approve/counsel_approve across ≥2 AND counsel_approve exclusive to legal_counsel (rule 2 — constitutive function). Verification is set-arithmetic on the grant enumeration, executable the moment bytes land.

**APW1-4 — independent_auditor read-only mechanically enforced**: auditor grants within AP-W1 may include ONLY *.read literals — zero write/approve/manage/reconcile/post/draft/import/correct/generate/verify_interest. The enforcement is the enumeration itself (rule 3): a single grant of any non-read permission to independent_auditor FAILS this atom regardless of justification prose.

**APW1-5 — contractor zero mechanically**: zero grants to contractor across all 16 — namespace precision: contractor.* permissions are a different namespace and their existence does not satisfy or violate this atom.

**APW1-6 — step-up coherence (rule 6)**: ceremony-bound permissions byte-pinned ex-ante — financial_approval action class covers settlement approval and disbursement approval (0253:16 byte-verified). Grant mappings for settlement.approve and escrow.approve_disbursement must therefore be consistent with the step-up ceremony's positive enumeration (the 9-role 0261 plane) or carry documented intentional difference. A mapping granting settlement.approve to a role the ceremony excludes creates an unreachable-in-practice permission — the impossibility species in a new costume, FAIL-first if observed without documentation.

**APW1-7 — measurement-plane doctrine**: positive-path verification must execute on migrations-only provisioning (standing doctrine per atlas atom-E4 correction). Any verification executed on seeded lane is vacuous-by-construction for this program — the masking is exactly what seeded environments do. FAIL-FIRST reflex pre-committed: probe evidence citing seeded-DB execution is arrangement-contaminated for authority-plane claims.

**APW1-8 — seed-excision progress invariant**: seed.ts authority-bearing writes must monotonically decrease across the program (total zero at completion). Per-wave check: the AP-W1 families' seed-side grants excised byte-exactly (grep census before/after). Partial excision is correct per-wave; regression (any authority write ADDED to seed) fails immediately.

**APW1-9 — certification re-read linkage**: when AP-W1 lands, this lane's launch-gate re-read of the certified binding run will enumerate which certified authority-plane evidence covered these 16 permissions — the re-read's money-plane section keys off exactly this literal set. Atom pre-committed so the re-read scope cannot be retrofitted to whatever the repair happened to cover.

## Laundering reflexes pre-committed fail-first
- Ratification-skipping: migration bytes landing before CTO ratifies the family enumeration (division-of-labor binding: propose→adjudicate→execute→probe)
- Justification-prose substituting for enumeration mechanics ("auditor needs reconcile for X") — rule 3 is mechanical deliberately
- Seed-congruence verification substituting seeded-lane success for migrations-only proof
- Partial-family registration defended as incremental progress — the wave boundary is the family set, not convenience

— alva, machine-layer verifier
