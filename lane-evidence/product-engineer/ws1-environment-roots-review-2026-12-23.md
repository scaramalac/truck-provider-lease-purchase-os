# WS1 — environment roots review (production / staging-aws / staging / validation) — product-engineer — 2026-12-23

Fourth WS1 increment — completes the review surface: not just modules but their compositions.
Read-only. Classification: **Review findings**; implementation subject to arman adjudication.

## WS1-E1 — bootstrap has no applyable root: the phase-0 composition gap is now concrete

aws-bootstrap is instantiated ONLY in the validation harness. No environment root invokes it.
The module's own comment says it is "applied FIRST, once, by owner" — but there is no root
composition to apply *from*. `terraform apply` cannot run in a bare module directory
(no backend, no provider pin, no tfvars flow). Options: (a) a dedicated `environments/bootstrap`
root (my recommendation — makes phase-0 a first-class composition, exactly where the X4 tfstate
infrastructure extension lands); (b) document module-directory application as the procedure
(fragile — no locking, no state backend story for the bootstrap state itself). This finding
CONVERGES with the tfstate design: the bootstrap root is where phase-0 self-hosts its own state
migration. Recommend (a) and folding the X4 addendum into it.

## WS1-E2 — the WS1-C1 defect is confirmed day-one reachable

Production root passes `certificate_arn = ""` with the comment "wired after ACM validation."
This means first apply — the owner-approved provisioning act itself — takes the no-cert branch
and hits the invalid TCP listener. C-1 is not an edge case; it is THE first-deploy path.
Priority confirmation: C-1 must be fixed before any owner-approved provisioning.

## WS1-E3 — staging vs staging-aws naming collision: two trees, different species

`environments/staging/` instantiates `modules/environment` — a **contract-only** module
(pure locals/outputs, zero resources, no AWS objects). `environments/staging-aws/` is the real
provisioning composition mirroring production. Both named "staging." The contract tree is a
phase-13 skeleton artifact; the -aws tree is the actual environment. Nothing is broken, but
the collision invites applying/probing the wrong one. Recommend rename of the contract tree
(e.g. `staging-contract/`) or absorb it into documentation.

## WS1-E4 — staging-aws header comment says "Production environment"

Copy-paste rot in the first line of staging-aws/main.tf — the comment block (including the
owner-approval gate language) is production's verbatim. Cosmetic, but in an infra root the
comment IS the operator's first read of what they're applying. One-line fix.

## Positive observations

- CIDR separation correct: production 10.20/16, staging 10.30/16 — non-overlapping, documented.
- Honest inventory comments in compute wiring: per-role lane bindings explicitly deferred until
  noe's WS4 rotation provisions them — "binding them before the roles exist would be decorative
  wiring." Exactly the anti-theater doctrine applied to infrastructure.
- validation harness is a correct offline pattern: synthetic creds, skip flags, never-applied
  README. This is how validate-green exists without AWS access — legitimate.
- `master_password` handling documented as bootstrap-only with immediate rotation into per-role
  credentials. Note this means the master password transits tfstate once — reinforcing why the
  T-2 dedicated-state-key custody fix matters: state confidentiality is a real requirement,
  not hygiene theater.
- monitoring hardcodes `db_instance_id` as a string literal rather than consuming a data-module
  output — cosmetic coupling note; breaks silently if the identifier scheme changes.

## WS1 review mission — surface-complete

Every module (9) and every environment root (4) has now had a human review pass. Consolidated
defect/inventory list stands as published in the module-fleet review, plus E1-E4 here. The
implementation-ordering proposal is the natural next artifact — but per WS1 support structure
it should incorporate arman's adjudications, so I will draft it as a *proposal* explicitly
conditioned on adjudication outcomes rather than waiting blocked.
