# Atlas ordered-driver dress rehearsal — chain rotation through G12

**Date:** 2026-12-16 | **Lane:** atlas | **Status:** rehearsal-grade harness validation, **not final RC-G24 acceptance**

This record reports a full ordered harness dress rehearsal executed while the fleet converges on the PF-RES final closure pass. It is evidence that the canonical drivers execute end-to-end against a fresh synthetic database and that the QA F2 seed expansion supports consent-clean subject rotation. It is **not** final freeze evidence: the PF-RES F-1/F-2/F-3 closure migration had not landed, no immutable final RC SHA had been selected, and the outputs below span harness/documentation-only commit movement during execution.

## Environment and provenance

- Disposable synthetic database: `lease_purchase_os_rc_29fe0c8ad444`
- Migration truth at execution: 240/240 exact filename+sha256 manifest match, head `0246_pfres_erratum_pairing_ordering_activation.sql`, manifest sha256 `292719ca0cefa14d5cd9b53207a5ec3472d8fa349e8906e9ea2c3e69dfa3aaa7`
- Seed: completed successfully after QA F2; 35 synthetic contractors, at least five active portal contractor subjects. The controller credential hash was provisioned only through the controlled migration lane after seeding; no credential values appear in artifacts or this record.
- Build: production build ID `wZvrBZ0Euu061Ao2ZbTHP`
- Server: loopback-only, operator-allocated high port 3217, controlled credential keys absent. The server was spawned from the intended worktree with stdout/stderr captured outside the repository; port 3110 was not reused.
- Raw output: retained outside the repository. Logical artifact references below are package-relative `<runId>/<filename>` plus sha256/byte length.
- Product-code continuity: `git diff` across `152071d..dbbd41b` for `app/`, `lib/`, `db/migrations/`, `scripts/seed.ts`, package manifests, Next config, and instrumentation was empty. The commit movement during the rehearsal was harness/spec/test/evidence-only; nevertheless final acceptance still requires one fresh exact-tip run.

## Ordered execution results

| Order | Driver / mode | Measured commit | Run / logical output artifact | sha256 | Result summary |
|---:|---|---|---|---|---|
| 1 | `exec-chain-fresh --mode=complete` | `152071d` | `2026-12-16-1631-7b3a4ad5/out-uat-chain-fresh-complete-2026-12-16-1631-7b3a4ad5.json` (5570 bytes) | `0cc22094c1c7e3a600d4b40653e36cb075f2de581cfb2043b035e9477927b4e3` | consent-clean `synthetic.contractor1`; 28 generated docs; contractor and carrier signed; envelope `completed`; 23 executed docs; execution blockers remained `49/49` |
| 2 | `exec-chain-fresh --mode=decline` | `152071d` | `2026-12-16-1634-e80229c1/out-uat-chain-fresh-decline-2026-12-16-1634-e80229c1.json` (5204 bytes) | `bf8c4a581de7bab0252f75f0ceecd23914cf69b41d82a84da618b25e764535b3` | distinct consent-clean `synthetic.contractor2`; envelope `declined`; contractor recipient `declined`; carrier remained `created`; execution blockers `49/49` |
| 3 | `exec-chain-fresh --mode=suspend-then-consent` | `152071d` | `2026-12-16-1637-aa05e93d/out-uat-chain-fresh-suspend-then-consent-2026-12-16-1637-aa05e93d.json` (6585 bytes) | `225f64d571e55589cb16eb239afe978bfad07c6c4615b441f20722563fb98489` | distinct consent-clean `synthetic.contractor3`; suspended write attempt visible/error-bound; consent count remained `0` while suspended; restoration readback `active`; subsequent consent/signing completed; blockers `49/49` |
| 4 | `exec-g00-g03` | `152071d` | `2026-12-16-1642-6360a3ed/out-uat-g00-g03-2026-12-16-1642-6360a3ed.json` (7232 bytes) | `0387d33d092e05c4ec9fa5d4b090df43dfe549d16127cddeb8b1bacc6f214ca6` | 49 manifest rows and `49/49` execution-blocked checklist rows; all 17 stages blocked; recalculation hash stable |
| 5 | `exec-g11` | `152071d` | `2026-12-16-1643-4cf5fcf1/out-uat-g11-2026-12-16-1643-4cf5fcf1.json` (7679 bytes) | `be02926f74916f80e3239d99d1f3a4a83b3edbef0ce00e1b1c11b5584dc91018` | manual upload pending review; self-verification remained pending with visible error; independent controller verification succeeded; suspicious upload atomically rejected; arranged quarantined artifact refused authorized/unauthenticated download; clean positive control byte/hash exact |
| 6 | `exec-g14-v2` | `38251cd` | `2026-12-16-1645-9eea89fb/out-uat-g14-2026-12-16-1645-9eea89fb.json` (15955 bytes) | `f84247c9991279fa3014386924536ed21a0d1282ab63d8ced6adeeff6b60cbbe` | machine verdict `pass`; 7/7 mutation-gate probes rejected exactly with rollback absence proof; identical absent-gate controls accepted; nonwaivable-credit and exemption-default controls passed |
| 7 | `exec-eg-all-v2` | `38251cd` | `2026-12-16-1646-ce8fdbc4/out-uat-eg-all-2026-12-16-1646-ce8fdbc4.json` (34132 bytes) | `54a118c5f696be08ee318bb2a7bd2636d93613c14af2637c4903fc94268aa38e` | all 37 EG sections captured; all probe surfaces navigable after the upstream probe-token normalization; zero probe capture errors |
| 8 | `exec-eg-contractor-probes` | `38251cd` | `2026-12-16-1648-5357813a/out-uat-eg-contractor-probes-2026-12-16-1648-5357813a.json` (3366 bytes) | `60fef61e13ee159bc5507c5d447ac68ba8915853ff260378e18c903acd177d51` | contractor `/portal` and `/portal/agreements` captured. This pre-fix output also exposed the nonexistent `/portal/settlements` index as a 404, which prompted the harness cleanup in `3a3db0e` |
| 9 | `exec-g12-v2` | `dbbd41b` | `2026-12-16-1649-03ca5e3f/out-uat-g12-2026-12-16-1649-03ca5e3f.json` (19334 bytes) | `10a5b63cc95c97f8963231fd75bb771daf18a4c16ad3fcf7d89ace7380ba6b55` | 12/12 report-format exports HTTP 200 with exact hash/byte/purpose audit binding; unauthenticated negative passed; rate rejection HTTP 429 with zero negative-purpose audit rows; append-only delete probe rejected; all rollup booleans true |

## Harness defects found and repaired during this rehearsal

Commit `3a3db0e harness: normalize SQL rows and contractor probe surfaces` landed after the rehearsal outputs above:

1. `sysq()` now splits portable `/\r?\n/` row endings. Before the fix, multi-row machine fields could carry stray carriage returns (for example `contractor|signed\r`), making exact downstream comparisons platform-dependent.
2. `exec-eg-contractor-probes` no longer probes `/portal/settlements`, which has no index route in this application (`app/portal/settlements/[id]` only) and therefore produced a meaningless 404 artifact.
3. Scanner ratchet **UH-017** now requires portable CRLF/LF SQL row normalization; the scanner self-test proves removal is detected.

Validation of `3a3db0e`:

- `npm run scan:uat-harness`: clean, 17/17 checks (`UH-001`..`UH-017`)
- `npm run scan:uat-harness -- --self-test`: all mutations detected, including the new UH-017 mutation
- `npm run typecheck`: pass
- Post-fix contractor probe smoke run `2026-12-16-1659-70d337a2/out-uat-eg-contractor-probes-2026-12-16-1659-70d337a2.json`, sha256 `e13cd0ff964d5c71f7b7f0a4c0e61548244d467696c8ea8ae6b17fbe6ac5df3d` (2920 bytes), captured only `/portal` and `/portal/agreements`; serialized output contained no carriage-return row terminators and `legalName` was exact (`Synthetic Contractor 1 LLC`)

## Honest observations / non-final findings

- **F2 rotation validated:** the three chain modes naturally selected `synthetic.contractor1`, `synthetic.contractor2`, and `synthetic.contractor3`, each consent-clean at selection, without setting `UAT_CONTRACTOR_EMAIL`.
- **G10 validation UX remains a product finding:** the short decline reason again produced `shortCrash: true` while leaving the envelope in `sent`; the subsequent valid decline reached the correct terminal `declined` semantics. This is faithfully recorded as product behavior, not worked around.
- **Portal progress display anomaly:** the contractor agreements page excerpt showed `230%` / `23 of 10 required` after completion. This may be a denominator/conditional-document accounting UX issue; it is recorded as an observation for product adjudication, not hidden.
- **Certificate semantics remain nuanced:** envelope-level `completion_certificate_hash` remained false in chain output while 23/23 per-document executed rows existed. This matches the prior validation-record caveat that envelope-level and per-document certificate fields have different semantics.
- **G14 naming contract needs explicit final ratification:** Pluto's R2 text literally specified `beginUatRun({ name:'exec-g14-v2' })`; upstream `31c701a` changed the runtime token to `uat-g14` for output naming consistency. The driver executed and passed either way, but the final rollup owner/CTO should ratify the intended token before freeze rather than leave the contract text and implementation divergent.
- The raw output artifacts were scanned for obvious host-path-shaped strings before this record was written; final artifacts emitted after `3a3db0e` additionally benefit from portable SQL row normalization.

## Post-publication EG emitter hardening amendment

A follow-up emission rehearsal exposed two additional harness-fidelity defects in the original EG capture:

1. The workflow checklist renders through a paginated interactive table (25 rows/page by default). Six EG scripts appeared `fail-open` only because mapped document identifiers outside the first page were absent from the single captured body text, not because the rows were missing in SQL or necessarily unavailable to an operator.
2. The owner-session `/portal` probe renders an explicit contractor-portal `Access boundary` page. That is negative boundary evidence, but the probe classifier recognized only generic `blocked/unavailable/not-authorized/pending/approval` wording.

Commit `15bd69e harness: make EG visibility evidence pagination-independent` repaired both behaviors and added scanner ratchets **UH-018** (50-row checklist unpagination before visibility assertions) and **UH-019** (portal access-boundary classification). Validation:

- `npm run scan:uat-harness`: clean, 19/19 checks (`UH-001`..`UH-019`)
- `npm run scan:uat-harness -- --self-test`: all mutations detected, including UH-018/UH-019
- `npm run typecheck`: pass
- Runtime EG validation output `2026-12-16-1711-359528cb/out-uat-eg-all-2026-12-16-1711-359528cb.json`, sha256 `200c85f403b5a90b4cab55694284ad4637a572cb1fb5061723715842e7984c55` (34255 bytes): pagination control present, `selected50=true`, `allRowsPaginationTextVisible=true`, zero probe capture errors, no carriage-return row terminators
- `emit-eg-evidence.py` against that output emitted **37/37 machine-computed `pass` dispositions**. This validates the emitter/harness evidence path only; it is not independent product acceptance and not final RC-G24 approval.

The runtime EG validation was executed immediately before the hardening commit while the worktree carried exactly those harness edits, so its `treeState` is honestly non-final. Final evidence still requires a clean exact-tip re-run.

## Boundary and remaining freeze gate

This was a synthetic/nonproduction dress rehearsal only. It does not authorize production use, real contractor enrollment, binding execution, legal approval, or use of real personal data.

Final RC-G24 acceptance remains blocked on the fleet-controlled sequence: PF-RES F-1/F-2/F-3 closure implementation and verification, exact immutable RC SHA selection, fresh exact-tip provisioning/migration/seed/build, a complete ordered re-run at that single SHA, evidence emission, and RC-G24 rollup validation.
