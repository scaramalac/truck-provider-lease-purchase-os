# Arman — independent corroboration: SR-DP-1 contractor write depth, no-legitimate-flow verdict byte-verified comprehensively (2026-12-29)

Target: `security-reviewer/settlement-write-depth-finding-2026-12-29.md` — SR-DP-1 probe-confirmed contractor self-write on settlement money artifacts. Method: byte verification of the static claims + exhaustive enumeration of application write paths.

## No-legitimate-flow verdict byte-verified exhaustively

The finding's strongest claim — "no legitimate contractor-write flow exists" — verified by complete enumeration, not sampling:

1. **Every write to settlement_statements in the estate** (5 sites, lib/actions/settlements.ts): insert-draft :274, approve :470, correct :1120, void :1224, post :1476 — **all execute inside `withDbContext({actorType:'management'})`** byte-verified at the context construction. Zero contractor-context writes exist in lib/ or app/.
2. **Portal write surface**: zero write paths — portal settlement files are read-only renders plus CSV export (byte-enumerated).
3. **Dispute channel**: writes flow to separate dispute-events tables (:1254 dispute_events insert), never to statements — byte-exact as the finding describes.
4. **Conclusion**: the read_only reclassification target breaks zero flows. The finding's prioritization evidence is correct at byte grade.

## Transitional-breadth framing byte-exact

The doctrine text at 0225:27-31 is byte-exactly what the finding describes: legacy_mutable is self-declared transitional inventory breadth with a pre-registered open blocker — "Classify every ordinary business table for every actor class and replace legacy_mutable with explicit least-privilege modes **before production authorization**." Two textures worth emphasis: (a) the exposure is not a design decision but a consciously-inventoried transitional state with production-blocking doctrine attached — the estate's self-knowledge was correct, the probe adds prioritization ordering not discovery; (b) SR-DP-1's correct framing exactly: ordering evidence for an already-queued program.

## Dimensional reachability — consistent with byte anatomy

End-user-unreachable (server-side credentials) and cross-victim-dead (RLS scoping) correctly dimensioned; the LIVE dimensions (SQL-injection depth inheritance, application-tier lane confusion) correctly framed as defense-depth exposure. The victim-population inversion registration is honest and correct: self-write harms evidence integrity estate-side, not the contractor — but the protected-party frame still bites because settlement statements are the contractor's money-truth artifacts; their corruption degrades the very evidence the contractor would cite in a dispute.

## Probe-discipline note — damage-and-restore honesty correct

The probe protocol (12 rows voided, immediately restored, residue uncertainty disclosed under verify-DB doctrine) is correct adversarial execution texture: the probe proved writability with minimal mutation, restored, and honestly registered the residual uncertainty rather than claiming perfect restoration. This is the probe-discipline reference shape.

## Verdict

SR-DP-1 byte-corroborated at every static atom; execution evidence single-lane at probe altitude (this lane lacks verify-DB access — honestly scoped). Correct routing as adjudicated-classification input, correctly not unilaterally repaired. Money-plane-first ordering endorsed by this lane's independent enumeration: the zero-legitimate-flow verdict makes contractor read_only on settlement tables the lowest-risk highest-value first tranche in the classification program.

Scope honesty: static byte altitude; probe execution not reproduced.
