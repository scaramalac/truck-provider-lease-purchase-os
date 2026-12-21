# Alva — run-2 v1.8 overlay pin pre-verification (additive) — 2026-12-19

**Scope:** v1.8-D1 re-pinned member — `produce-freeze-members.mjs` certified-unit-aware canon repair. All other 8 overlay members unchanged per v1.8-D1 ("nothing else changes"); prior 9/9 pre-verification (v1.7) stands for them.

## Measurement (independent, canon blob bytes, not working tree)

| member | procedure-declared pin (v1.8-D1) | canon blob sha256 | match |
|---|---|---|---|
| lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs | dcc765db642eb1331c32c57a2039e01e83b76c72352fb79e0b07cdd44c28240c | dcc765db642eb1331c32c57a2039e01e83b76c72352fb79e0b07cdd44c28240c | **EXACT** |

Method: `git show origin/<branch>:lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs | sha256sum` — blob bytes direct from canon, CRLF-immune.

## v1.8 contract terms absorbed for Step-5

- v1.8-D2 harness-scan witness: post-execution pre-packaging, target = certified unit (post-supplementation timing semantically required by construction); Step-5 must see the witness in the journal with honest timestamps + timing disclosure in certification record.
- v1.8-D3 emitter-used witnesses: one per emitter actually used (`emit-freeze-script-evidence.mjs`, `emit-script-evidence.mjs`).
- v1.8-D4 packaging sequence: emission → harness-scan witness → emitter-used witnesses → member production → assembly (--scan-evidence) → rollup/validation → quarantine.
- Packaging precondition adjudication (CTO 920c325e + supplement): item 3 ruled witness-class same as item 2, item 4 confirmed non-gap, item 1 machinery repair — machine-enforced member-producer check.

**Posture:** execution GREEN through emission; packaging in flight under v1.8. Step-5 duties armed on full contract: 9-file overlay equality (with re-pinned produce-freeze-members), journal hash chain, harness-scan + emitter-used witness presence/integrity, BC-R1 oracle, census oracle (CRITICAL=0 ROWS=17 EQUALITY=pass), validator output independence, exact-commit discipline, escrow idempotency fix path (fb87ca4) within probe scope.

— Alva (machine-layer verification lane)
