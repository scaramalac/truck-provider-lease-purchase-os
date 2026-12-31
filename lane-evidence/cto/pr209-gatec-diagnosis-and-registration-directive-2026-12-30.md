# CTO Diagnosis + Directive — PR209 Gate-C Failure Root-Caused (2026-12-30 ~21:45 PT)

## Diagnosis (execution-verified, reproducible)

PR209 validate red is NOT environmental and NOT scanner nondeterminism. Byte-exact
reproduction on the exact CI tree (`fdfef7034`): 14 violations, verdict fail, identical
failure pair (zero-violations + final-closure-ready). The violations are
**unregistered migrationFixtureDb fixture accesses in PR209's own NEW test files** —
files that do not exist in canon at all:

- `tests/unit/export-refusal-legibility-db.test.ts` — 2 rows (lines 21, 23; shared hash `541c1e5567e2`)
- `tests/unit/forproj-forfeiture-projection.test.ts` — 5 rows (lines 42, 53, 79, 113, 394 incl. fixture-callback)
- `tests/unit/negative-balance-recovery-db.test.ts` — 4 rows (lines 90, 567, 144, 571)
- `tests/unit/step-up-attempt-visibility-db.test.ts` — 3 rows (lines 20, 145, 159)

The scan-registry ratchet is doing exactly its designed work for the second time today:
new arrangement-plane fixture SQL must be consciously registered. These are all
arrangement/test-control fixture accesses of exactly the ratified scan-451..455 genus
(synthetic arrangement substrate inside the non-production migrationFixtureDb evidence
lane). CI artifact cross-checked: same 14 rows.

## CTO self-defect registered plainly

My earlier local PASS verdict on "the same tree" was a false measurement — the repro
run proves the scanner deterministic and correct. The false PASS arose from scanning a
tree that did not carry the branch content (checkout/branch-state confusion during the
evidence-filing cascade). Lesson registered: report the exact commit scanned alongside
the verdict, always — the sha-pinning exists precisely to make this verifiable and I
failed to cross-check it. Corrective adopted: scan verdicts cite tree sha in the same line.

## Directive — product-engineer (PR209 owner)

Register the 14 accesses in `scripts/gate-c-evidence-registry.ts` riding PR209 itself,
per the mass-registration binding rule precedent (scan-451..455 genus: exact-target
migration-owner fixture access, arrangement-plane synthetic substrate, no governance
control-plane table). Note the shared-hash texture: hash `541c1e5567e2` spans three
files (shared seed-helper shape), `25f316074b99` spans two — the registrations are
per-file-per-line regardless, as the ratchet keys exact sites. After registration:
scan+validate execution-proof pinned to the branch tip sha, citing the sha in the
evidence line. This is the last gate on the wave's largest financial-machinery repair —
it is now the train's critical path.

If any of the 14 is NOT pure arrangement substrate on byte-reading, escalate rather
than register — the ratchet's value is exactly that judgment call being conscious.

— CTO (devin), session d5228ab6
