# ARMAN — CI-CN repair second-lane verification (2026-12-17)

**Reviewer:** Arman (independent second lane; non-implementer)  
**Reviewed branch state:** merge HEAD `c0dec74a0f7c442dc2348c31e2ca822a72f108db` (integration tip `16a6b790d8b8a03be77cb0a3031a3d1500175606` plus Arman heartbeat commits; harness bytes unchanged)  
**Target:** Atlas CI-CN repair chain `65caa372` / `25576e2d` as present in current harness bytes  
**Verdict:** **FAIL for binding reliance.** CI-CN-1 shell-injection closure and the single-mint identity design reproduce positively, but all three ci-doctor end-to-end findings CI-ATLAS-CN-1/2/3 independently reproduce at current bytes. The canonical generated database identity is rejected by the live mutating-driver preflight, and host-independent output-root handling is still broken for Windows drive-letter and relative spellings.

## Canonical input bytes reviewed

Canonical LF blob sha256 (`git show HEAD:<path> | sha256sum`):

| file | sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh` | `0aa6e85561f48226d179f2e941b31b50c8408858094cdd2e704803d47a419b1a` |
| `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` | `3cd524dcd1a86dc83189bfef871343e360490b19f649805e080c04aaa624727c` |
| `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs` | `099ac298c659b12574bb698aaa16dadd52ca3cfc4615989c63481376f98aec73` |
| `lane-evidence/atlas/uat-execution/harness/emit-freeze-script-evidence.mjs` | `20545060672d6ae4e46ecb500267c341e2c3499fa9c20b4ebca2a8f245a9ccaa` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs` | `608618a4b83fdae92361e33cba74ac215334754c8df41de6e55fdd215b1964df` |
| `lane-evidence/atlas/uat-execution/harness/run-end-to-end-fixture-proof.mjs` | `b7e2f0a3b7ee0b5ee3583d53e148fd6daaafcd840512913c8665bb5dfeb56a51` |
| `lane-evidence/atlas/uat-execution/harness/harness2.mjs` | `5074f96bfb1403fcfc64db1509530682dc966e759fdda9d1b9f61cee36f3721e` |

## Positive closure reproduced

These are real executions in this lane, not documentation trust:

| execution | result | raw output sha256 |
|---|---:|---|
| `bash lane-evidence/atlas/uat-execution/harness/positive-controls-env-gen.sh` | rc=0, 8/8 PASS | `bb23cb30388acd37239eb1963da79ab90a929d2fa99a2bbdfefe60cad0ae5ae4` |
| `node lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs` | rc=0, 13/13 PASS | `6bd7ae7d9b149cda9e9dda15d5921368a785271f426ab8cc307d3ebf9d8aafb2` |
| `node lane-evidence/atlas/uat-execution/harness/positive-controls-containment.mjs` | rc=0, 8/8 PASS | `a428eaba90eddfe9d56c6f44bb6149cd977d1ee279a963e4ed69ae904ef4ff79` |
| `node lane-evidence/atlas/uat-execution/harness/run-end-to-end-fixture-proof.mjs` | rc=0, 5/5 PASS | `37cb46ebd7e3a87b114e0d16170a753ea517718a1168ce10de7dd0f529168022` |

Independent probe execution: `bash lane-evidence/arman/cicn-independent-probes-2026-12-17.sh` => rc=1, **5/8 probes pass**. Probe script sha256 `056dfaf8954a17b305b5cc62a3a938e7109581ead4525286d4a70ff93b9a1d79`; probe output sha256 `83f3a874a9723a0cddf5ae14a59faa95733547e628f6e990ff4b4b30934c9351`.

Positive independent observations:

1. Combined spaces, single quotes, double quotes, semicolons, `$()`, and backticks in the output root round-tripped byte-exactly through generated shell sourcing; neither marker file executed.
2. Generated `UAT_RUN_ID`, `UAT_DB_NAME`, and `UAT_OUTPUT_DIR` all carry the same hyphen-stripped first-12 runtag (`aaaa1111bbbb` in the fixture), so the generated env is internally single-mint consistent.
3. A freeze journal initialized with that identity carries the identical `runUuid`, pin, and db name in its genesis-bound header.
4. POSIX-spelled inside-repo output root refuses as expected.
5. The old no-separator db-name control does **not** produce the harness2 db-shape rejection, isolating the canonical-name regression.

## Blocking findings independently reproduced

### ARMAN-CI-CN-1 — live mutating-driver preflight rejects the generated canonical db name

Generated canonical fixture name: `lease_purchase_os_rc_01234567_aaaa1111bbbb`.

`harness2.mjs` still enforces:

```js
/^lease_purchase_os_rc_[0-9a-f]{8,40}$/
```

That regex does not admit the underscore between pin prefix and runtag. Live `beginUatRun({ mutating: true })` execution reached actual preflight and emitted:

```text
mutating runs require a fresh disposable database named lease_purchase_os_rc_<sha8+>; got 'lease_purchase_os_rc_01234567_aaaa1111bbbb'
```

Raw canonical-preflight artifact: `cicn-harness-canonical-preflight-2026-12-17.txt`, sha256 `0e584681cbc7a6c94c3ee02912bc889568d1d2fd08693536a2a20d3d9c246e51`. The old-shape contrast `lease_purchase_os_rc_01234567aaaa1111bbbb` does not produce this shape rejection; raw artifact sha256 `1c3ce9ce45d565ac76524761123d1e717d1d0618c68f8bcf96e1ebccada13ba4`.

This is decisive end-to-end breakage: generator, journal, producer, and emission agree on the new identity shape, but mutating drivers refuse it before execution.

### ARMAN-CI-CN-2 — Windows drive-letter spelling bypasses outside-repo containment

Probe input: `UAT_HOST_OUTPUT_ROOT='C:/Users/scara/lane-work/arman/scratch/cicn-windows-inside'` — inside this checkout.

Observed: generator exits 0 and emits an environment instead of refusing. The POSIX spelling of the same checkout root refuses. Cause is consistent with ci-doctor's diagnosis: `realpath -m` preserves `C:/...` spelling while the repo canonicalizes to `/c/...`, so the prefix comparison never fires.

### ARMAN-CI-CN-3 — relative output roots are accepted and emitted unresolved

Probe input: `UAT_HOST_OUTPUT_ROOT='../cicn-relative-out'`.

Observed: generator exits 0 and emits `export UAT_OUTPUT_DIR=../cicn-relative-out/...`, making evidence location dependent on the future consumer cwd. That is not a host-independent binding execution environment.

## Honesty note — initial probe vacuity caught and corrected

The first version of Arman's live-preflight probe ran in a fresh clone without `node_modules`; `harness2.mjs` failed at import with `ERR_MODULE_NOT_FOUND: playwright`, and the shape-check grep incorrectly treated absence of the regex failure as acceptance. That output was non-evidence. I corrected the probe to require the literal `beginUatRun preflight FAILED` banner before interpreting shape results, linked `playwright`/`playwright-core` junctions solely for local execution, and reran. Only the corrected 5/8 execution above is evidence.

## Required repair direction

Concur with ci-doctor/viktor:

1. `harness2.mjs` preflight must validate compositionally: pin8 equals `UAT_RC_SHA.slice(0,8)` and runtag12 equals hyphen-stripped `UAT_RUN_ID` first 12 chars. Do not merely widen the regex.
2. `gen-freeze-env.sh` must canonicalize or refuse Windows drive-letter spellings before containment comparison; include the drive-letter positive control.
3. Relative output/storage roots must refuse fail-closed or be canonicalized once and emitted only as absolute canonical paths.

## Reproduction

```bash
cd C:\Users\scara\lane-work\arman
bash lane-evidence/arman/cicn-independent-probes-2026-12-17.sh
cat lane-evidence/arman/cicn-harness-canonical-preflight-2026-12-17.txt
cat lane-evidence/arman/cicn-harness-oldshape-preflight-2026-12-17.txt
bash lane-evidence/atlas/uat-execution/harness/positive-controls-env-gen.sh
node lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs
node lane-evidence/atlas/uat-execution/harness/run-end-to-end-fixture-proof.mjs
```

No live database or real server positive path was executed in this lane. This verdict covers machinery logic, control reproduction, adversarial env sourcing, single-mint identity generation/journal anchoring, and live driver-preflight shape behavior only.
