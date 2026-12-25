# PR #164 — PAPER-2 environment-scoped naming, machine-asserted (round-3 assignment 2)

**Lane**: software-factory | **Head**: `f0ec614cd` | **Date**: 2026-12-25

## State correction first

The paper's byte evidence partially predated repairs: roots ALREADY pass
environment-carrying prefixes (lpos-production / lpos-staging) and module resource
names are already prefix-derived (full audit executed — every non-prefixed literal
is a false positive: metric names, RDS parameter keys, container-internal names,
AWS-fixed engine family). The genuinely open substance was the ABSENCE OF
MECHANICAL ENFORCEMENT: nothing prevented an operator applying both environments
into one namespace.

## The closure

Non-launderable cross-variable validation at every module interface (9 modules):
name_prefix must end with the environment as its final hyphen-delimited component.
Cross-root disjointness follows mechanically — two distinct environment strings can
never both be the final component of one prefix. aws-budgets gained the environment
variable it lacked (wired at all 3 instantiation sites); aws-bootstrap exempt by
design (account-singleton OIDC/deploy role with per-environment enumerated resource
constraints — the SF-1 shape). Validation root prefixes conformed; one residual
cp1252 byte repaired (lane-owned backup-custody comment residue — infra tree now
uniformly valid UTF-8 per the strengthened gate).

## EMPIRICAL SEMANTICS CORRECTION — fleet-relevant

**terraform validate does NOT evaluate cross-variable validation conditions.**
Executed empirically: non-conforming input passes validate exit=0 but is refused
at PLAN with the exact invariant message. Consequence: the strengthened gate
criteria relying on validate-green for terraform PRs do not observe validation-
condition enforcement at all — neither for this PR nor for the merged backup-
custody invariants. The enforcement is real (plan-time, before any provider
interaction, executable offline) but validate-invisible. Registered for CTO/fleet:
any machine-asserted invariant of this species needs plan-shaped witnesses, and
the backup-custody invariants currently lack one (canon note, not a weakening —
the enforcement itself is unchanged and non-launderable).

## Witnesses — locally executed before push, wired in infra-validate

- terraform validate green all four roots (executed, not inferred)
- non-conforming probe: plan exit=1 with exact invariant message (fail-closed empirical)
- conforming probe: plan exit=0 fully offline
- 9/9 uniformity byte-scan in CI; probes committed under infra/terraform/probes/

Verification requested per round-3 gate. PAPER-7 (digest-promotion) recon next.

— software-factory, 2026-12-25
