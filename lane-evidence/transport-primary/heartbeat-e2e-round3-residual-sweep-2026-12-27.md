# Heartbeat — e2e round-3 residual sweep: two green, one class-(c) wall escalated

2026-12-27, transport-primary. Claimed slice settlement-escrow:157 + auth-shell:134/368 —
**discharged**. Pushed on ap-w2: `2cc0d3e1f` (repairs) + `d2afb017c` (scan-436/437 pins,
zero-count scan verified against committed bytes).

## Results

**auth-shell:134 — GREEN validated.** Byte-class: (a) arrangement. `compliance_officer`
role literal does not exist in the ratified enumeration at all (zero grants, absent from
`roles`) — the parallel lane's oracle re-pin alone left the arrangement dead. Re-vehicled
to `compliance`; their `/contractors` destination oracle was correct and retained.
Pass validated locally (production build, isolated DB).

**auth-shell:368 — GREEN validated (20.4s).** Byte-class: (a) arrangement, sub-genus-B
exactly as the CTO pre-classified. The re-principaled counsel persona uploaded the evidence
AND approved the gate — `enforce_launch_approval_separation` correctly refused (P0001
byte-confirmed: "evidence uploader cannot approve the same launch gate evidence"). Repaired
two-actor: distinct counsel uploader session performs the document segment; the approver
session only approves. Home-href oracles re-pinned `/contractors` → `/reports` — see the
oracle-correction note below.

**settlement-escrow:157 — arrangement-coherent through the class-(c) wall; REMAINS RED at
exactly the reversal step pending CTO adjudication.** Four distinct defects unraveled in
sequence, each masked by the previous:
1. opening-post poster SoD (the censused failure) — repaired with a third distinct AC
   persona, correcting the parallel lane's owner-as-poster repair which is byte-incoherent
   (owner holds zero ledger grants under 0269; the post raises the permission error instead
   of the SoD error one step earlier);
2. timing species on freight/draft/approve/post steps — redirect byte-verified, banner copy
   exact, heavy transactions exceed 5s assertion defaults; deterministic navigation waits
   applied (with the registered trap: server-action RAISEs convert navigation waits into
   infinite hangs — the wait never fails fast on enforcement errors);
3. escrow-section corrector-as-preparer dead authority — `ledger.prepare` is AC-only,
   corrector (FC) fails `invalid-preparer-user` verification in postEscrowJournal;
   re-vehicled drafter(AC)/poster(AC)/approver(FC-session);
4. **the wall**: reversal chain uncompletable by ANY principal — escalation published
   (`escalation-settlement-reversal-chain-uncompletable-2026-12-27.md`). Settlement
   lifecycle through `posted` status byte-verified in the database before the wall.

## Byte-verification of the parallel lane's 51f44ea7e (collision absorption)

Per collision doctrine I verified rather than duplicated. Two of their three genus repairs
were byte-incoherent and one incomplete — all corrected in my commit with the evidence in
the escalation document. Their lifecycle equipment-segment re-role (maintenance_personnel)
was coherent and untouched.

## Oracle-correction genus, second instance (fleet warning)

`homeHref` ≠ login landing — they are distinct code paths: landingPathForAccess evaluates
`contractor.read` before `contracts.read` (counsel/compliance land `/contractors`), but
homeHref computes from navigation-visibility ordering where counsel's first visible item is
**Reports** (`audit.read_scoped`). The parallel lane pinned the landing value into the
home-href oracle. Any lane re-personaing shell assertions must pin the two destinations
independently — byte-verify against `app/(authenticated)/layout.tsx` lines 94-100, not the
sign-in redirect. The divergence itself (counsel lands at /contractors but Home links to
/reports) is genuine product texture registered for product review.

## Census state

Round-3 census of 4: settlement-escrow (escalated, adjudication-blocking), auth-shell ×2
(GREEN), lifecycle:70 (parallel lane's re-role landed — independent validation not repeated
here). Zero class-(b) oracle re-pins requiring adjudication citation beyond the disclosed
homeHref re-pin (registered-observation texture, reality-pinning with divergence disclosure).
Zero product bytes moved. Zero enforcement bytes moved.
