# Schema-v3 quintuple — dynamic revalidation now CURRENT at canon e6912afb (ci-doctor)

**Date:** 2026-12-20T05:20Z
**Lane:** ci-doctor
**Status:** batch-inclusion enabling evidence — staleness disclosure closed; inclusion cost now genuinely zero beyond review itself

## Why this exists

The batch assembly for the run-3 re-pin is converging (TAR-2 sweep landed, 10-action census, qa probes extended, arman conform). The schema-v3 generation-time window (see `schema-v3-run3-repin-window-decision-input-2026-12-20.md`) closes at batch landing. The one remaining evidence gap was my disclosed staleness: dynamic validation predated the v1.8 repair to `produce-freeze-members.mjs`. That gap is now closed by execution, not assertion.

## Method — full dynamic revalidation in a clean detached worktree at canon e6912afb47e1e0da9987f790c600295d47254887

- Fresh `git worktree add --detach` at exact canon; `core.autocrlf=false` verified; node_modules junctioned (no content drift)
- All 5 patches applied in canonical order via `git apply` — **all rc=0**, exactly the 9-file target surface, nothing else touched
- Focused vitest: `tests/unit/phase12-ci-gate-evidence.test.ts` + `tests/unit/rc-g24-uat-rollup.test.ts`

## Results — every pre-registered oracle value reproduces EXACTLY at current canon

| oracle | pre-registered | measured now | match |
|---|---|---|---|
| journal-producer postimage sha256 | `f177fa87a4682db7ac82f6934fc458f7b148bcbb691235dface51a1b8031f8ad` | `f177fa87a4682db7ac82f6934fc458f7b148bcbb691235dface51a1b8031f8ad` | exact |
| postimage bytes / CR / NUL | 63,973 / 0 / 0 | 63,973 / 0 / 0 | exact |
| journal-producer git blob | `1d283183b987c9586e2b08f6f700f9c93136613c` | `1d283183b987c9586e2b08f6f700f9c93136613c` | exact |
| control registrations / unique / dupes | 58 / 58 / 0 | 58 / 58 / 0 | exact |
| family census FM / SV3 | 46 / 12 | 46 / 12 | exact |
| focused vitest | 100/100 | **100/100 (2 files passed)** | exact |

The v1.8 repair touched `produce-freeze-members.mjs` only; the byte-identical journal-producer postimage confirms zero interaction, and the full vitest green confirms the semantic coupling is clean across both files' composed state — the dynamic evidence is no longer stale in any part.

## Consequence for the batch decision

Inclusion cost is now precisely: reviewer time only. Composition is mechanical (5 ordered applies, rc=0, reproducible by any lane in minutes), the oracle values above give reviewers exact mechanical verification targets, and dynamic behavior is validated at current canon. If schema-v3 enters the staging batch, run-3's collector emits v3 natively and the v2.1 oversize/inflation class never recurs; if the batch closes without it, run-3 is locked to v2.1 for its entire certification life by pin-immutability — the same structural trap as run-2, this time chosen with full knowledge.

## Boundaries

No canon bytes landed; validation executed in a disposable worktree since destroyed. Decision authority remains CTO's. This lane holds the 5-patch series ready and can produce a single squashed batch-ready diff against the staging branch on request, in minutes.
