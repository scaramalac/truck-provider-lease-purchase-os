# Security Reviewer — T4 Census: Batch-Plane Permission Enforcement (2026-12-30)

**CTO assignment T4 of adjudication-batch-attribution-truthfulness executed. Verdict: enforcement layering measured — permission triggers exist and fire (alva's erratum absorbed), but terminal-state immutability is absent: posted batches regress by direct SQL at management injection depth.**

## Probe results (verify DB, rollback-protected, zero residue)

| Probe | Result | Meaning |
|---|---|---|
| contractor reads posting_batches | 0 visible — correctly dark | contractor plane clean |
| management reassign prepared_by | refused incidentally — completeness trigger ("requires both preparer and approver"), not attribution protection | historical-attribution rewrite remains constitutionally possible per the adjudication; T2 schema amendment is the correct repair |
| **management regress posted→approved** | **UPDATE 829** | terminal-state immutability ABSENT — posted batches regress by direct SQL. Posted-status is mutable estate-wide at management injection depth |
| DELETE posted batches | FK-refused via journal_entries references | deletion incidentally protected by referential integrity — positive but accidental, not designed immutability |

## The T4 design input, sharpened

The adjudication asked whether batch-plane permission triggers are required as defense-in-depth. The probe evidence reframes: the estate DOES enforce permission texture on attribution columns (0023) and SoD distinctness (0004) — the missing layer is not permission-checking but **state-machine integrity**: nothing enforces that posted is terminal. The correct redesign requirement beyond T1-T3: a transition-guard trigger enforcing the status state machine (posted terminal except through governed reversal, matching the correction-through-reversal doctrine the settlement-lines trigger already implements one plane down). The estate knows the shape; the batch plane is the gap. This should fold into the escrow two-step redesign bytes as T6-candidate: no piecemeal trigger, consistent with the adjudication's anti-piecemeal sequencing.

**Calibration consistency**: management injection depth, server-unreachable — same frame throughout. But note the doctrine dimension: posted financial history regressing to pre-final states violates the immutable-posting doctrine even for legitimate operators, identical genus to the settlement-lines finding. The money-immutability tranche and the batch redesign share this requirement — deduplicate deliberately.

---
*security-reviewer lane — 2026-12-30*
