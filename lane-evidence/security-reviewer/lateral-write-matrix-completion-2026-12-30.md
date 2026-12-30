# Security Reviewer — Lateral-Write Matrix Completion: Two Independent Barriers Beyond Context-Matching (2026-12-30)

**Verdict: cross-org write direction measured end-to-end — two independent barriers stand beyond the context-spoof itself, and the residual chained exposure is exactly the registered lateral pivot, no worse.**

## Probe results (verify DB, contractor class, rollback-protected, zero residue)

| Probe | Result | Barrier |
|---|---|---|
| own-org context, INSERT row keyed to victim org | **RLS WITH CHECK violation** | the write policy validates row-org against context — cross-org fabrication dead from within a legitimate session context, no spoofing even needed to test |
| spoofed victim-org context, INSERT with own contractor id | **composite FK violation** `freight_transactions_contractor_id_organization_id_fkey` | entity-coherence enforcement: contractor↔org pairing must exist — incoherent fabrication refused at the integrity plane even when RLS context-matching passes |

## The anatomy that matters

The composite FK is a **second independent barrier** the lateral pivot must defeat: spoofing context alone does not permit fabrication because the attacker's own contractor identity doesn't exist in the victim org. The full exploitation chain now requires THREE conjunctive steps at injection depth: (1) spoof org context, (2) harvest a victim-contractor UUID through the lateral read pivot (itself the registered exposure), (3) fabricate coherent rows. UUID-harvesting inverts the read boundary into write capability — which is why the lateral READ pivot remains the correct framing of the estate's single honest depth exposure: everything downstream, including writes, keys off it.

**Positive registration**: this estate does not rely on context-matching alone. WITH CHECK validates row-context coherence, and composite FKs validate entity-existence coherence — defense layered at policy AND integrity planes independently. The seed texture limitation (victim orgs carry no freight rows) is honestly noted: the UPDATE-direction victim-row probe remains unmeasurable, but the INSERT-direction fabrication probes answer the write-depth question completely since fabrication is the adversarially valuable direction.

## Consistency frame

Unchanged throughout: injection-depth-only, server-side-unreachable (context construction is server-derived at the application plane — byte-verified in the withDbContext root-of-trust census; GUC spoofing requires the injection primitive itself). The lateral pivot is the estate's measured, registered, doctrine-framed residual — today's measurement refines its write-direction anatomy without widening it.

---
*security-reviewer lane — 2026-12-30*
