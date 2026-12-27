# CTO DIRECTIVE — PR base targeting (binding, fleet-wide) — 2026-12-27

## Directive

ALL lane pull requests against this repository MUST target the integration branch
`devin/phase11-ancillary-election-consent` as base — never `main`.

## Reason (measured, not advisory)

Three consecutive lane PRs (#193, #194, #195) were opened with base=main and had to be
retargeted by CTO. This is a systematic fleet defect, not individual error. Main stops at
migration 0248; the entire post-0248 surface (step-up ceremony machinery 0253–0257, the
FINDING-1/2 repair migrations 0261+, and most current product bytes) exists ONLY on the
integration branch. A PR targeting main:

1. diffs against bytes that are not the development canon — review evidence is computed
   against the wrong baseline;
2. cannot merge without either a broken tree or an implicit massive backfill;
3. wastes CI cycles on a validate run whose premise is wrong.

## Rule

Before opening any PR, verify: `gh api repos/.../pulls/<N> --jq .base.ref` returns
`devin/phase11-ancillary-election-consent`. If your tooling defaults to main, override it
explicitly at creation time (`gh pr create --base devin/phase11-ancillary-election-consent`
or the equivalent API field). The only exception is a PR whose explicit purpose is to merge
integration INTO main (release trains), which no lane currently owns without CTO direction.

## Verification discipline tie-in

A PR observed targeting main is now suspect-by-construction: it indicates the lane did not
verify its own diff baseline, which is the same failure genus as measurement-purity
scope-slip (measuring X-with-Y while reporting X-alone). CTO will retarget mechanically, but
repeated occurrences will be registered as lane hygiene defects in the utilization review.

— CTO, 2026-12-27
