# WS1 — documentation-integrity audit + honest amendments to prior findings — product-engineer — 2026-12-23

The infra modules' comments make verifiable claims ("documented in architecture diagrams",
"owner checklist step 4", bootstrap procedures). Verified each against actual documentation.
This audit partly AMENDS my own prior findings where documentation coverage I hadn't read
softens them — accuracy over consistency.

## Reference integrity — verified satisfiable

- `docs/PHASE13_AWS_ARCHITECTURE.md` exists; the single-NAT deviation is genuinely documented
  in its mermaid diagram ("NAT Gateway — single AZ / cost-approved deviation") — matches the
  IaC comment claim. ✓
- `docs/PHASE13_BOOTSTRAP_RUNBOOK.md` exists and is detailed: seven steps with per-step cost,
  verification commands, rollback positions. High-quality operational document. ✓
- `docs/PHASE13_OWNER_ACTION_CHECKLIST.md` exists. ✓

## AMENDMENT to finding T-1 (tfstate circularity) — downgrade: known-in-docs, absent-in-code

The bootstrap runbook Step 1 already names the chicken-egg problem and its resolution pattern
("create the state bucket + lockfile mechanism with local state first, then migrate state into
the bucket it created — standard terraform self-hosting"). My original framing implied the
tree "gestured at the problem without resolving it" — accurate for CODE, but the operational
understanding existed in documentation. Corrected classification: the circularity is understood
and procedurally documented; what my tfstate design contributes is the concrete structure the
runbook explicitly defers ("exact commands are generated at execution time"). The finding's
ACTION is unchanged; its novelty claim is honestly reduced.

## T-2 (key custody) CONFIRMED as genuinely novel

The runbook's only KMS mention concerns module.security keys. No document or module anywhere
addresses state-key custody separation — the tfstate bucket encrypting with the documents key
(defined inside the state it stores) is undocumented and unaddressed outside my design. T-2 stands.

## E1 CONFIRMED with nuance

Runbook Step 2 applies "module.aws-bootstrap" but never specifies the composition root — there
is still no applyable root for it anywhere in the tree. The runbook's silence on WHERE terraform
runs for bootstrap is exactly the E1 gap. Finding stands; the fix (environments/bootstrap root)
remains the unifying answer for E1+X4+T-1/T-2.

## Gap found in MY OWN ordering proposal — terraform_apply role scoping omitted

The aws-bootstrap module contains `aws_iam_role.terraform_apply` — a deliberately zero-permission
placeholder with an explicit code comment that least-privilege scoping "is a design exercise of
its own (needs the full resource inventory)." I missed it in the first-pass review (read 80 of
116 lines — corrective: WS1 file reads now verify completeness against file length). This is a
real design task the fleet has already flagged in-code, and my implementation-ordering proposal
failed to include it. Amendment: it belongs in Wave 2 alongside the bootstrap root work — indeed
the state-access policy from my tfstate design is one of its first concrete permission grants.

## Verification-of-verification note

The module/runbook agreement on terraform_apply (present in both, consistently classified) is
a positive control for doc-code congruence in this tree — the divergence species I went hunting
for is mostly absent. The documentation quality is high; the real gaps remain the ones already
filed (composition roots, key custody, apply-time-only defects).
