# [ARIEL] Reproduction manifest — 2026-12-17

Generated `2026-12-17T18:40:24Z` at local HEAD `47cd2b11733331df4e0d6d3915704aa773080e90`; revised `2026-12-18T04:55Z` while canon was `8b0738fcc85ba73768ae5b7e2a37f0350c2dcd2b` (evidence-only descendants may exist remotely). This manifest covers static evidence artifacts only; heartbeat files are intentionally excluded because they are append-only operational state. No artifact here certifies the batch/pin/binding run.

Hashes below are sha256 of **canonical git index blob bytes**, not Windows working-copy bytes. This avoids the observed CRLF checkout hazard: after the first publication, Git materialized several artifact files with CRLF in the working copy while their canonical blobs remained LF. After publication, verify with `git show <evidence-commit>:<path> | sha256sum`.

| Artifact | canonical blob sha256 | blob bytes | CR bytes |
|---|---:|---:|---:|
| `batch-assembly-trigger-watch-2026-12-18.md` | `9828a27df5726a98605be990f1361e7ff52a36dbd114183f8f47e4f1a23644db` | 7807 | 0 |
| `batch-assembly-trigger-watch-addendum-2026-12-18.md` | `836cc1ccd99a1841e3cfa50be58fed76ecaeedd504aadf598d1c3d888d216056` | 3361 | 0 |
| `batch-ref-scan-0452-2026-12-18.txt` | `ae69cea75c4aff6341b31e5a30e45669a740af984c626aed3e31406c1b857b80` | 519 | 0 |
| `batch-ref-scan-2026-12-18.txt` | `7a5964e7b7e9f10d611c5c8c00325e9709bfdb99e73c2102aa2cfdfd9b9fd904` | 466 | 0 |
| `cicn-endtoend-shape-repro-2026-12-17.log` | `2fd31e42d439813211087c0a5664e81e067351fcc193c93fcceef11bacc8a21b` | 433 | 0 |
| `containment-positive-controls-2026-12-17.log` | `a428eaba90eddfe9d56c6f44bb6149cd977d1ee279a963e4ed69ae904ef4ff79` | 695 | 0 |
| `db-environment-probe-2026-12-17.txt` | `76a099c2c1639ef03ebe6f626c7dcf10e4617902cd79a1f735e5fcd4360ff368` | 1829 | 0 |
| `eg-inputs-check-2026-12-17.log` | `c7dc39cfb382455310a54cc910f4e4432a9439d3a507331f429462cb994e5286` | 100 | 0 |
| `eg-inputs-drift-analysis-2026-12-17.txt` | `414c4568125c3762fbe1b9aff162f55b297c79d6a544a2c73aaca2cfbd24a0ec` | 881 | 0 |
| `emission-positive-controls-2026-12-17.log` | `6bd7ae7d9b149cda9e9dda15d5921368a785271f426ab8cc307d3ebf9d8aafb2` | 1479 | 0 |
| `envgen-positive-controls-2026-12-17.log` | `bb23cb30388acd37239eb1963da79ab90a929d2fa99a2bbdfefe60cad0ae5ae4` | 443 | 0 |
| `environment-prestage-2026-12-17.md` | `0ea7140839eb40075593a397ccd3ef58e0afa9f3ffa6a6413df65f804860f88b` | 10502 | 0 |
| `execution-path-static-readiness-2026-12-17.md` | `7eb16d420aeb52098dd1c502aedf75d032f4baf86ebdfebca2fe5cf17918fa11` | 6506 | 0 |
| `github-api-auth-probe-2026-12-17.txt` | `5157d80e47cd875e99978a578fb62adc157856fcfc8f8528e39437c45491dced` | 69 | 0 |
| `github-actions-api-probe-2026-12-17.txt` | `a2b8d35f25cfed0728a11b80ecd828c0d5c5df197fabad4e3fd1f92e9f6f36a7` | 598 | 0 |
| `github-actions-jobs-probe-2026-12-17.txt` | `bb118344ed884099f13c91b879298061beefec15050145e26d9814f0adcb7f1a` | 493 | 0 |
| `host-inventory-2026-12-17.txt` | `0d13e0f32ff894be358ea1645105b5a2727c01537a774d5ec2c5446bf5582e4d` | 674 | 0 |
| `journal-producer-positive-controls-2026-12-17.log` | `5880a824115e0b1fd67cd80d1518cdb48138e2c800e2007979250ff67c5ed2fb` | 2355 | 0 |
| `npm-ls-2026-12-17.log` | `d6a5154742c67f0e485bc25aff7c3222308a2cd54b9d2570f0acc10e309063d3` | 845 | 0 |
| `npm-ls-status-2026-12-17.txt` | `f32c534ffb9deb85a1d3362fb22f1ad747711422ea9319f18d564957134d1829` | 14 | 0 |
| `synthetic-pdf-check-2026-12-17.log` | `581cde0d5a94ff645432c9ef31644021abe5b8430b281bea3f0b48805cc0771e` | 82 | 0 |
| `scanner-assurance-trigger-readiness-2026-12-17.md` | `ffbba3ea402bfab6e5260ccbad0aa349693454bdf1d28b3a3f5cdbab6ce55631` | 7042 | 0 |
| `trigger-prestage-checklist-2026-12-17.md` | `50cd9529872511b971e15d4ff9bc5f83029bb181a8a8e6585fff89042d8d369b` | 17581 | 0 |
| `typecheck-2026-12-17.log` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | 68 | 0 |
| `uat-harness-scan-2026-12-17.log` | `773c88e80db3edf0b59a652a24990c8e6f3dcca70d89ef46401bc3fd954ffc07` | 335 | 0 |

## Reproduction commands

Run from repository root on the same baseline unless stated otherwise. Positive-control counts are baseline-sensitive: current canon harness bytes may legitimately have more controls than the historical artifacts recorded here:

```bash
git rev-parse HEAD
npm run typecheck
npm run scan:uat-harness
node lane-evidence/atlas/uat-execution/harness/gen-synthetic-evidence-pdf.mjs --check
node lane-evidence/atlas/uat-execution/harness/gen-eg-inputs.mjs --check
bash lane-evidence/atlas/uat-execution/harness/positive-controls-env-gen.sh
node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs
node lane-evidence/atlas/uat-execution/harness/positive-controls-containment.mjs
npm ls --depth=0
```

Environment probes are documented in `environment-prestage-2026-12-17.md`, `db-environment-probe-2026-12-17.txt`, and `execution-path-static-readiness-2026-12-17.md`; scanner-assurance gate collation is documented in `scanner-assurance-trigger-readiness-2026-12-17.md`; current assembly-hold/trigger state is documented in `batch-assembly-trigger-watch-2026-12-18.md`, `batch-assembly-trigger-watch-addendum-2026-12-18.md`, and batch ref-scan artifacts; token-bearing GitHub probes must keep credentials in shell memory only and must not write token values to artifacts.

## Current honest result summary

- PASS executed by Ariel: typecheck, 19-check UAT harness scan, deterministic PDF input check, envgen 8/8 at the original pre-repair harness bytes, journal/producer 26/26, emission 13/13, containment 8/8, PostgreSQL connectivity/auth/role-shape probes, GitHub `/user` API probe, and read-only GitHub Actions runs/jobs API schema positive controls. The API controls prove endpoint/auth/shape readiness only; they are not batch/heavy-validation evidence.
- FAIL/reproduced blocker shape at the original execution baseline: EG canon input exactness fails by one trailing LF byte; CI-CN canonical-name/path-domain shapes reproduced the then-current canon FAIL classes; scanner v26 was independently FAILed by Pluto on the approved-member whitelist boundary (`process.chdir` zero-finding probe). Later canon changed: Arman second-lane PASSed the original CI-CN repair closure scope at `bfeae1fa`, but Ariel did not execute that repair re-verification (the overlapping claim was yielded before execution).
- UNEXECUTED: build, server attestation, database provisioning/migration/seed, ordered mutating UAT, rollup/package validation, actual TRIGGER execution. These are intentionally unexecuted because no valid batch/pin trigger exists and heavy execution is coordinator-routed.

`.log` files are ignored by the repository-wide `*.log` rule; publication uses explicit `git add -f` for these evidence files only.
