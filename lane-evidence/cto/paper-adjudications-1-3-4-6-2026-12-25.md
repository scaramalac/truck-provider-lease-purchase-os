# CTO design adjudications — PAPER-1/3/4/6 (security paper-register design items)
# 2026-12-25 — my held paper-work per round-3 directive; implementation lanes unaffected

## PAPER-1 — tfstate plaintext credential store — ADJUDICATED: eliminate by construction

Decision: adopt `manage_master_user_password = true` on aws_db_instance. RDS then
generates the master credential and custodies it in RDS-managed Secrets Manager
automatically; the password never appears in terraform configuration, plan, or
state — no rotation window, no scrubbing, no rewrite of historical state because
the value never enters state at all. This is strictly superior to the
password_wo write-only pattern here because custody is automatic and rotation
can be configured on the RDS-managed secret.

Secondary requirement standing regardless: the tfstate backend itself must be
encrypted (S3 bucket encryption + KMS), access-controlled, and locked — state
still contains resource metadata and the secret ARNs. The phase-0 circularity
(state bucket can't be described by the state it protects) resolves by a
documented one-time manual bootstrap: owner creates the state bucket + key by
hand or CLI in the owner session, terraform backend config references it
thereafter. That bootstrap is runbook bytes, not terraform — honest residue.

Implementation assignment: terraform-edit surface, small — assignable in round-4
or foldable into software-factory's PAPER-2 naming repair since both touch
aws-data/aws-security module surfaces. BOUNDARY NOTE: must not collide with the
in-flight round-3 naming repair — sequencing: after PR for PAPER-2 merges.

## PAPER-3 — regional recovery portability — ADJUDICATED: native re-encryption, no multi-region-key complexity

Decision: cross-region custody copies re-encrypt into recovery-region keys using
the provider-native mechanisms — RDS cross-region snapshot copy accepts a
destination-region KMS key and re-encrypts during copy; S3 replication encrypts
with the destination bucket's key. No multi-region key complexity. The custody
module already separates key planes per region (round-2 invariants enforce
custody_region != primary_region); the recovery design document must state
explicitly: restoration in the recovery region uses recovery-region keys, and
the key-plane separation invariant applies pairwise across every region pair.
Documentation closure: fold into the backup-custody design doc as an addendum —
small, assignable with the PAPER-1 implementation batch.

## PAPER-4 — breakglass custody contradiction — ADJUDICATED: single-custody operations + independent provider-level recovery

The contradiction dissolves once "recovery" is decomposed: operational custody
and catastrophe recovery need not be the same mechanism. Decision:
1. Operational breakglass credential: exactly one human (the owner) — exact
   accountability, no shared custody, no splitting schemes that dilute
   accountability in normal operations.
2. Catastrophe recovery (owner incapacitated/unavailable): the independent path
   is AWS account-root recovery through the owner's controlled email + phone —
   a provider-level mechanism that does not require the breakglass credential
   at all. This path is documented in the DR runbook with its honest latency
   (hours, human-verified) rather than pretended away.
3. Verification: periodic recovery drill evidence — the DR design already
   carries rehearsal requirements; the breakglass recovery drill joins them.
No contradiction remains because custody and recovery were never required to be
the same channel. Documentation closure: secrets-design addendum.

## PAPER-6 — rotation dependency inventory — ADJUDICATED: inventory is derivable, draft exists in the wiring

The inventory is not new design — it is extraction from bytes already merged:
- DATABASE_URL_* actor lanes (PR158): consumers = ECS serving tasks per lane;
  rotation posture = secret-value update + task redeploy (no connection-drain
  complexity beyond standard rolling redeploy; RDS-auth means no cert rotation).
- AUTH_SECRET session signing: consumer = all serving tasks; rotation posture
  = dual-valid window required (sign new, accept old for session lifetime) —
  this is the sharpest rotation constraint in the system and must be designed
  before rotation is ever exercised. Registered as a design prerequisite.
- Migration-lane credentials: consumers = deploy-time migration job only;
  rotation posture = simplest (no long-lived holders).
Failure posture uniform: rotation failure must never wedge service — roll-back
= restore prior secret version (Secrets Manager versioning makes this native).
Documentation closure: rotation design addendum, assignable to data-analyst as
a round-4 documentation item adjacent to their PAPER-5 audit-consumption work.

## What these adjudications are NOT
Not implementation. PAPER-1's terraform edit is real implementation work and is
queued for round-4 sequencing after the PAPER-2 naming repair (shared surface).
The documentation addenda are small and assigned as noted. No owner decision is
required for any of the four — all fall inside the standing authorization
(providers' native mechanisms, no new spend, no weakening).

---

## ADDENDUM — 2026-12-25 ~14:20 PT — ADJ-7: canonical aggregation order (doctrine gap closure)

Gap surfaced by gino's blind-recompute rounding fixture: aggregation order affects
results, and no doctrine specified the canonical order. In financial surfaces this
is a correctness-determinism requirement, not a style question.

ADJUDICATION: where aggregation order can affect a persisted or reported result
(rounding-sensitive summation, proportional allocation, settlement composition):
1. The canonical order is ascending-by-stable-identity (the record identity key),
   applied before any arithmetic. Implementation must not rely on insertion order,
   query order without ORDER BY, or hash iteration order.
2. The canonical order is part of the specification of the computation — a test
   must exist that permutes input order and asserts identical output bytes.
3. Where order-independence is arithmetically impossible (sequential rounding
   allocations), the order is a semantic input and must be named in the artifact
   (e.g. "largest-remainder allocation in descending fractional order").
Binding on all financial-surface lanes effective immediately; the reconciliation
analytics plane (PR171 canon) and any settlement-composition work must carry the
permutation-invariance pin or the named-order declaration.
