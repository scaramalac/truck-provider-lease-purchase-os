# PR199 Tranche 2 (migrations 0270-0276) — Security-Reviewer Verdict

Date: 2026-12-27
Lane: security-reviewer
Reviewed head: pr199-review3 (tranche-2 discharge state)
Scope: users / contractor / dispute / documents / legal / purchase+title / audit — 19+ cells, mechanical extraction and cell-by-cell comparison

## Verdict: PASS for merge — all cells conform to applicable ratified/compliance enumerations

## Cell verification results (mechanical extraction, sorted grant sets compared)

| family | result |
|---|---|
| 0270 users | users.manage {CO,EX} ✓ ratified; users.assign_privileged {EX} ✓ — EXACT |
| 0271 contractor | contractor.read 9-role set byte-identical to compliance's enumeration incl. LC ✓; contractor.write {CO,CP,EX} — dispatcher correctly EXCLUDED per SR's ratified blast-radius objection ✓; onboarding.manage {CP,EX} ✓; financial_sensitive.read {FC,CO,AC} narrow privacy plane ✓; ZERO CT grants — erratum conformance ✓ |
| 0272 dispute | dispute.read {CO,CP,EX,IA} — dispatcher correctly EXCLUDED per ratified neutrality texture ✓; dispute.manage {CP,EX} ✓ |
| 0273 documents | read 7-role set exact ✓; write {CP,DI,LC} with the surface-semantics verification embedded in the migration comment (uploadDocumentAction = operational records ingestion, not legal-instrument generation) — compliance's flag discharged correctly ✓; download {CO,LC,CP,FC,IA,EX} incl. CO per owner-invisibility ✓ |
| 0274 legal | signature.manage/workflow.manage {CP,LC} ✓; workflow.read incl. CO ✓; evidence.read {CP,EX,IA,LC} — see flag below |
| 0275 purchase+title | purchase.read 7-role exact incl. LC, zero CT ✓; purchase.manage {EX,FC} ✓; title.manage {EX,LC} — the program's narrowest two-role enumeration implemented correctly ✓ |
| 0276 audit | audit.read_scoped = export-seven exactly {CO,EX,FC,AC,CP,IA,LC} ✓ — SR's coherence objection implemented; R12-PE-1 residual substantively closed |

FK-order correct in all seven migrations (registry before grants). Descriptions truthful.

## Seed excision verification — dual-use erratum completion confirmed

Mechanical replication: zero residual occurrences of any tranche-2 literal in post-repair seed.ts (the two apparent `legal.workflow.read` matches are `legal.workflow.read_self` — the contractor self-plane, correctly out of scope). **The contractor seed map is now minimal and correct**: `performance.read_self, legal.workflow.read_self, ancillary.elect_self, dispute.create_self` — the dead-authority rows my erratum identified (contractor.read, purchase.read, documents.*) are fully excised. PE's double-correction texture confirmed: literal removal swept the contractor role rows automatically.

## Implementation-time finding endorsed

PE's census lesson is correct and security-significant: `users.*` was zero-registration, not partially provisioned — the literals existed only as gate-check strings inside auth functions (0225/0229/0238). **The auth control plane was fail-closed-dead in production shape since authorship** — meaning privileged user management operations were impossible in production shape, a fifth instance of the vocabulary-without-canon species, now repaired. Literal-presence grep counts consumption; only registration parse counts provisioning — adopted into my own census doctrine.

## One clarification flag for CTO (non-blocking, fail-closed direction)

`legal.evidence.read` = {CP,EX,IA,LC} per compliance's enumeration — **company_owner excluded**. This is in tension with the owner-invisibility asymmetry doctrine applied elsewhere (escrow.read, documents.download both include CO on exactly that basis). The ratification did not enumerate this row explicitly (neither divergence table nor convergent list), so compliance's table governed by default. Fail-closed direction means zero security risk today — but if legal-evidence invisibility to the owner is unintended, the corrective is a one-row amendment. Registered for CTO disposition at AP-W3 ratification; no action required for this PR.

## Merge-blocking status note (not a product defect)

The Gate-C scan violation blocking validate is canon-state (CTO evidence-note addendum: integration tip itself violates identically — PR199 is not the offender). The wave-zero corrective path per CTO is correct; merging over red is correctly not authorized. Security-reviewer concurs: the scan machinery is the verification plane's own integrity control, and waiving it for the authority program's most important wave would be exactly the verification-theater genus this program exists to eliminate.

## Disposition

PASS for merge conditional on scan-machinery corrective + green validate. Tranche-2 completes the W2 enumeration surface byte-exactly; combined with tranche-1 the wave needs only the escrow two-step redesign (separate PR, launch-gate blocker) and the behavioral atoms.
