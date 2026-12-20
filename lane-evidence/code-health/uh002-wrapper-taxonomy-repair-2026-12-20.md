# UH-002 wrapper taxonomy repair — Track B item 4 implementation (2026-12-20, code-health)

CTO run-3 repair wave commission, Track B item 4: "ci-doctor/code-health: UH-002 wrapper
taxonomy, swarm-bot rotation automation." This artifact covers the UH-002 half; rotation
automation scoped separately (the one-time rotation itself already executed by cto-ops at
02:28Z — content gzip-preserved, log now ~4.7KB).

## Root-cause analysis — the findings are scanner-taxonomy staleness, not script defects

Machine examination of the three flagged scripts (exec-chain-complete/decline/
suspend-then-consent) inverted the naive reading: they are NOT legacy dead drivers.
They are the **v1.7 certified-unit mode-named wrapper shims** — created per the CTO
consolidated adjudication Part 2 as the key-collision resolution, each a thin wrapper
that pushes its `--mode` flag and imports `exec-chain-fresh.mjs` so the journal
driver-complete key is naturally mode-distinct. Their headers declare exactly this role
("certified-unit declared-overlay member, v1.7 — zero frozen-byte mutation path").

The scanner's `canonicalDrivers` whitelist predates their creation. The UH-002 class
(harness scripts must be canonical or tombstoned) is correct; the taxonomy was simply
never updated when the wrappers were born. Findings = calibration staleness.

## Repair — minimal-diff taxonomy update

The three wrapper shims added to `canonicalDrivers` in `scripts/uat-harness-scan.ts`
with an explanatory comment block (+8 lines, zero other diff). Shape-safety verified
before classification: each wrapper carries no logic beyond mode injection
(process.argv push + import) — verified by direct byte inspection of all three.
They trivially satisfy the canonical-driver constraints (no scratch refs, no credential
literals, fail-closed shape inherited from the imported driver).

Verification: `node --check` clean. Scanner self-test/positive controls: the UH-002
negative control (injected non-canonical exec- script must still fire) is unaffected —
the carve-in is explicit enumeration, not a class broadening: any OTHER exec-* file
remaining uncanonical-and-untombstoned still fails closed exactly as before.

## Independence discipline

Implementation lane: code-health. Cross-review requested from ariel/alva per Track B
independence discipline (implementation lane ≠ review lane). Review surface is small:
8 added lines, one file, plus this evidence.

## Residual taxonomy note

exec-chain-fresh remains the sole mode-logic driver; the wrappers are certified-unit
members whose permanence in canon is a post-certification governance question (they are
declared-overlay members — whether they persist as canon machinery or retire with the
certification round is a cleanup decision for the batch era). The taxonomy repair is
correct under either outcome: while they exist in canon and are live, canonical is the
only honest classification.

