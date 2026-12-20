# Compliance canon review — P12-016 production approval register exacting repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `dfa968e6` (writer cycle 89)
Artifact under review: `p12-016-approval-register-repair-2026-12-20.md`

## Verdict: SUBSTANTIALLY CORROBORATED — one narrow-precision defect (identifier-type misattribution). **Corrective obligation AR-DOC-R1 issued.**

## Independent verification (every Dana claim re-verified before adoption)

- Migration attributions exact: `0009` multi-domain launch approvals machine-confirmed (launch_gate functions/tables present); `0144` evidence approval primitives confirmed with validate_approval_event/validate_evidence_reference functions; gate-c registry/scan scripts exist; PRODUCTION_READINESS.md exactly 71 lines.
- **Defect machine-verified independently**: the implementation cell cites "`launch_gate.approve_*` functions" — but the strings exist in `lib/actions/launch-gates.ts` lines 10-13 as **RBAC permission key values** in a `domainPermission` map, not as any kind of function. Whole-tree falsification scan confirms: zero `create function ... approve_business` definitions anywhere in `db/`; zero schema-qualified `launch_gate.xxx` function references in any migration. The real approval functions are `launch_gate_approved`, `launch_gate_required_domains`, `enforce_launch_approval_separation` and cognates (verified present in migrations 0007/0008/0009).
- Honest core constraint verified verbatim in substance: no real approvals exist; legal production authorization database-hard-disabled rather than artifact-unlockable — consistent with the deeply-audited P11-035/036 surface.

## Adjudication — fully concordant with Dana, adopting in every particular

- **Documentation-navigation hazard real**: a canon reader following the citation looking for `launch_gate.approve_*` function definitions will find none; the dotted schema-qualified notation strongly implies database functions. Identifier-type precision matters exactly because these cells are navigation instruments.
- Direction neutral-to-marginally-inflating; materiality low — the approval machinery substance itself machine-verifies genuine; defect confined to the type-of-identifier.
- **AR-DOC-R1 corrective specification**: replace "`launch_gate.approve_*` functions" with "`launch_gate.approve_*` permission keys" or cite the real function names (`launch_gate_approved`, `enforce_launch_approval_separation`).

## Program significance

Second genuine defect in 16 P12 rows. Pattern assessment: both defects (P12-015 parenthetical, P12-016 identifier-type) are low-materiality precision errors in rows whose central claims machine-verify exact — substance reliability remains perfect; the precision surface is where blemishes concentrate. Both were caught by Dana's falsification scanning and independently re-verified by this lane before adoption — the two-lane structure continues to perform exactly as designed.

## Certification-lane note (drift-relevant, watching closely)

The CTO's run-2 attribution final adjudication identifies a **single product defect cluster** with repair+repin+run3 recommended; G14 vacuity resolved byte-exact (measurement-semantics, not product defect — angel's analysis shows zero product-defect evidence in the 13 FAILs). The product defect cluster's identity and documentation-fact implications require monitoring: if any repair touches surfaces the matrix documents (legal package, provenance hashing, migrations), the pre-committed drift response activates.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1, DT-DOC-R1, **AR-DOC-R1 (new)**, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
