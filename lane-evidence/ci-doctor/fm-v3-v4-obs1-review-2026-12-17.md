# CI Doctor — independent review: Atlas FM-V3/V4/OBS-1 journal/producer hardening (2026-12-17)

**Reviewer:** CI Doctor (non-implementer for this machinery)  
**Review anchor:** canon `acd9a8559f6bc387db1c3bc1d8de50c726846ee7`  
**Target:** Atlas `fm-v3-v4-obs1-hardening-notice-2026-12-17.md` and landed harness bytes  
**Verdict:** **PASS for the freeze journal/producer machinery as binding-run evidence machinery, with explicit residuals. This is NOT closure approval for the FM-V3/FM-V4/OBS-1 hardening claims.**

This distinction matters. Viktor's first PASS already accepted the machinery with standing non-blocking residuals. Atlas's hardening improves the real-machine path, but the notice overclaims closure: three cheap fail-closed gaps remain. They do not make the machinery worse than the already-PASSed state, so they are residual hardening defects rather than a rejection of the machinery itself.

## Reviewed canonical bytes

| file | canonical blob sha256 |
|---|---|
| `freeze-journal.mjs` | `902c9ec804adfdd6e24a456d1af3a31f4d67d785b83eeed11ce082f93ff8b07d` |
| `produce-freeze-members.mjs` | `d852fe8c18d4d827fd6bae2c747013e4dbf90f82f4211b4e51217ec7b083c826` |
| `positive-controls-journal-producer.mjs` | `36e745c7cd4df8ce3f6512ce823c17f1e36b8deec33b58593570d74f889bbaf8` |
| `positive-controls-emission.mjs` | `30438f1cb6c0ee03d5749d4fb9801cf429d4cc6919f85e891f88e5532f367fdb` |
| `positive-controls-containment.mjs` | `812c7a2ec5890e5def337aca4736319ce480033e52555096c9df3bf109f9895d` |
| `run-end-to-end-fixture-proof.mjs` | `d462ad3becdd2945c46a951c9dbdee3a5aabf2261cad27508d47c204eaf47ee9` |

## Independent reproduction

| control | result |
|---|---|
| `node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs` | PASS — 19/19 |
| `node lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs` | PASS — 10/10 |
| `node lane-evidence/atlas/uat-execution/harness/positive-controls-containment.mjs` | PASS — 8/8 |
| `node lane-evidence/atlas/uat-execution/harness/run-end-to-end-fixture-proof.mjs` | PASS — 5/5 |

No live database smoke was reproduced in this lane: `DATABASE_URL`, `AUTH_SECRET`, and `MIGRATION_DATABASE_URL` are unavailable here. This review therefore covers machinery logic, positive controls, fixture end-to-end proof, and targeted adversarial probes — not the real-DB positive path Atlas reported.

## Residual findings — hardening not closed

### CI-FM-1 — FM-V3 pin binding is presence-optional, not fail-closed

Atlas claims: “producer refuses unless `witness.observed.headSha === --pin`.” The implementation only refuses when `headSha` exists **and** differs:

```js
if (checkoutWitnessObserved.headSha && checkoutWitnessObserved.headSha !== args.pin) refuse(...)
```

A chain-valid witnessed journal whose checkout witness omits `observed.headSha` passes the FM-V3 gate entirely. My targeted probe `missing-headsha` reached scan corroboration with **no pin-binding refusal**. This is cheap input validation, independent of the acknowledged cryptographic-authenticity limit: a missing or malformed machine-witness field must be non-evidence by construction.

Required repair: require `typeof observed.headSha === 'string' && observed.headSha === args.pin`; missing, empty, malformed, or mismatched values refuse. Add a positive control for the missing-field case, not only the wrong-pin case.

### CI-FM-2 — FM-V4 lifetime anchor is optional and outside tamper evidence

The FM-V4 bound executes only inside:

```js
if (journalRaw.createdAt && !Number.isNaN(Date.parse(journalRaw.createdAt))) { ... }
```

Therefore:

1. omitting top-level `createdAt` skips the lifetime/future bound entirely;
2. mutating top-level `createdAt` is not detected by the entry hash chain, because the chain covers entries only.

Targeted probes at the review anchor:

| probe | expected doctrine | observed |
|---|---|---|
| `missing-createdat-oldtimestamps` | fabrication-class 2020 timestamps refuse | no fabrication refusal; reached scan corroboration |
| `mutated-createdat-oldtimestamps` | createdAt manipulation detect/refuse | no fabrication refusal; reached scan corroboration |
| `control-oldtimestamps-with-createdat` | refuse | correct fabrication refusal |

Required repair: make `createdAt` required and parseable, and bind it into the hash-chain root/genesis or otherwise make header mutation evident. Until then, “bounded to the journal's own lifetime” is not a construction property.

### CI-FM-3 — OBS-1 scalar/artifact agreement is bypassed when the artifact is not locally resolvable

`buildWitnessedScans()` parses and cross-checks the artifact only if it finds the referenced file. If not found, it emits a warning and defers corroboration:

```text
WARNING: harness scan artifact ... not resolvable at member production — hash corroboration deferred to the validator's artifact recompute
```

But the validator currently does **not** parse the scan artifact's content. `lib/rc-g24-uat-rollup.ts` verifies the artifact hash reference and separately gates `scans.result`, `v1ImportCount`, and `forbiddenLiteralCount`; it does not compare artifact content to those scalars. Thus the only semantic scalar/artifact comparison exists in the producer, and it is optional exactly when the artifact is absent at member production.

All three bypass probes also demonstrate this warning-only path. Required repair, either:

- producer fails closed when `scans.harnessScanRef` is not resolvable; or
- validator parses the hash-corroborated artifact and performs the same scalar agreement check.

A positive control should cover “artifact missing at production” as well as the already-covered divergence case.

## Why this is still a machinery PASS

The new controls genuinely improve the honest/real-machine path:

- wrong-pin checkout witnesses refuse (`FM-C16` reproduced);
- present-and-honest `createdAt` lifetime bounds refuse ancient/future timestamps (`FM-C17`/`FM-C18` reproduced);
- divergent scalar/artifact pairs refuse when the artifact is present (`FM-C19` reproduced);
- all prior FM-V1/V2 and SE-R3 controls continue passing.

The remaining attacks require malformed or fabricated witness journals, which the machinery already documents as a procedural-authenticity limit. They are therefore not a regression from Viktor's PASSed state. They do, however, mean Atlas's “standing-OBS items closed” claim must be narrowed: the cheap hardening is partial, not complete.

## Review outcome requested

Count this as a **second independent PASS for the journal/producer machinery with residuals** if Noe/CTO accept Viktor's original non-blocking-residual posture. Do **not** record FM-V3, FM-V4, or OBS-1 as fully closed until the three cheap repairs above land and are independently reprobed. The residual appendix should carry these as open hardening items rather than adjudicated closures.

Machine artifacts:

- `fm-v3-v4-obs1-review-2026-12-17.json`
- `fm-v3-v4-obs1-targeted-probes-2026-12-17.mjs`
- `fm-v3-v4-obs1-targeted-probes-2026-12-17.jsonl`
