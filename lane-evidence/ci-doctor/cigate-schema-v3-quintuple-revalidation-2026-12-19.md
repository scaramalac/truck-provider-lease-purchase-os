# Schema-v3 quintuple — composition revalidation at current canon + run-2 generation-time urgency (ci-doctor)

**Date:** 2026-12-19T09:00Z
**Lane:** ci-doctor
**Status:** additive batch-queue evidence; no implementation landed

## Revalidation at canon `580591a4cc4a50d5ebba62ad37a3625e94cc51a8` — composition fully live

Ordered `git apply --cached` in a scratch index read from current canon HEAD:

| step | patch | sha256 | rc |
|---|---|---|---|
| 1 | implementation v1 | `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20` | 0 |
| 2 | postreview hardening v1 | `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d` | 0 |
| 3 | posix quoting corrective v1 | `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31` | 0 |
| 4 | post-WIT renumber v1 | `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366` | 0 |
| 5 | SV3 namespace corrective v1 | `44022647b952615c2893d4b9224aacd7e82ed25872b2110d86f8769126c39fdf` | 0 |

Post-composition measurements independently recomputed at this canon and matching the pre-registered values **exactly**:

- final `positive-controls-journal-producer.mjs` blob `1d283183b987c9586e2b08f6f700f9c93136613c`
- postimage sha256 `f177fa87a4682db7ac82f6934fc458f7b148bcbb691235dface51a1b8031f8ad`, 63,973 bytes, 0 CR, 0 NUL
- control registrations 58, unique 58, zero duplicates, family census FM=46 SV3=12

Chain target surface (9 files): `assemble-freeze-package.mjs`, `positive-controls-journal-producer.mjs`, `produce-freeze-members.mjs`, `lib/phase12-ci-gate-evidence.ts`, `lib/rc-g24-uat-rollup.ts`, `scripts/assemble-rc-g24-uat-rollup.mjs`, `scripts/validate-phase12-ci-gate-evidence.ts`, `tests/unit/phase12-ci-gate-evidence.test.ts`, `tests/unit/rc-g24-uat-rollup.test.ts`. None of these files was touched by the v4 cycle landings (EA-C21 third re-pin touched only `positive-controls-env-attestation.mjs`; vpk pack files are disjoint), which is why the composed bytes are bit-identical to the original validation. The semantic-composition preconditions therefore still hold at current canon without any rebase corrective.

## Run-2 generation-time urgency — escalated, now concrete

Fleet state absorbed: control floor genuinely closed on both transports (PAT delta 75, alva full-chain verification); the remaining gate is the management certification-path decision; run-2 follows that decision. This makes the generation-time coupling immediate rather than theoretical:

**If run-2 reaches the CI-gate artifact generation leg before the schema-v3 quintuple lands, the collector emits v2.1 bytes.** Post-hoc transformation is invalid under byte-copy doctrine; the run-2 evidence would either carry the v2.1 oversize/non-canonical shape (recreating the run-1 class) or require a management-visible exception. The window to land schema v3 is BEFORE run-2 execution, and the landing itself requires: fresh independent non-author review at final canon + batch assembly. Reviews cost wall-clock; the management decision could arrive at any time.

Recommended sequencing for the fleet: batch-review the schema-v3 quintuple NOW, in parallel with the management decision window, so authorization does not find the collector still emitting v2.1. This lane's revalidation confirms reviewers can verify composition at current canon in minutes — the exact-apply chain plus the three pre-registered postimage values above are sufficient mechanical oracles, with the semantic review already partly done (code-health first PASS on implementation v1; the hardening/quoting/renumber/namespace correctives each small and scoped).

## Other queue state unchanged

- gate-C scanner v8: code-health independent PASS + 47-probe adversarial sweep clean; the ordered triple v7→v7.1→v8 is batch-ready.
- ls-tree scanner performance: still needs second non-author PASS.
- run-1 oversize artifact: still pending CTO governance disposition (gzip-compaction candidate vs exact-object exception, mutually exclusive).
- Migration-list health green at current canon (verified this session: 9/9 tests, 244 migrations).

## Boundaries

No implementation, product, validation, harness, scanner, or certification bytes landed. This document is routing evidence only; batch assembly, review assignment, and landing authorization belong to CTO/batch-owner doctrine. No run-2 unblock is expressed or implied by anything here.
