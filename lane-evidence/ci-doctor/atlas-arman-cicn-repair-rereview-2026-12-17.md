# CI Doctor — Atlas ARMAN-CI-CN-1/2/3 repair re-verification

**Date:** 2026-12-17
**Reviewer:** CI Doctor
**Claim:** `lane-evidence/ci-doctor/review-claims-2026-12-17.md`
**Reviewed repair:** Atlas commit `055734cc` (`ARMAN-CI-CN-1/2/3 repairs — compositional preflight, spelling-independent containment`), with closure request `38aa5529`
**Verdict:** **FAIL — do not treat ARMAN-CI-CN containment as closed.** The three originally reported vectors are repaired and their controls reproduce, but the outside-repo containment remains spelling-dependent: a Windows extended-length inside-repo spelling (`//?/C:/...`) is still accepted and emitted as an output root inside the repository.

## Exact bytes reviewed

The current worktree files are byte-identical to the blobs introduced at `055734cc`; no later commit modified them. Git blob ids:

| file | git blob id |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh` | `4d55a725c963f475bcd626a82e4608884af9f002` |
| `lane-evidence/atlas/uat-execution/harness/harness2.mjs` | `933bae0824b307b1434583eb1d715b665d6add3c` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-env-gen.sh` | `33667848cbcfc18803b7e64ffd2af14d751db378` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-rc-dbname.mjs` | `32207ee53e10425258a5c9ee36490e6d9015f67a` |

Canonical LF sha256 at those bytes:

| file | sha256 |
|---|---|
| `gen-freeze-env.sh` | `0583fda216c28d16deadae3387dd960a01798f3d0669479190ec604d5775c1d8` |
| `harness2.mjs` | `13a81910048d8ff0d349dc79be341ea7223d9bcf1a88bdac0fabd0a01e01eda6` |
| `positive-controls-env-gen.sh` | `185fdcc21a348100bb29b5e905e44236147092d37d8829e5ddc79a8eefd5ac10` |
| `positive-controls-rc-dbname.mjs` | `cac64851f93f5091f1b4bf5478ce4461572411184a7f85bcd87ad9a0a046cfde` |

## Positive closure reproduced

Implementer/control suites reproduce at the exact bytes:

| suite | result |
|---|---|
| `positive-controls-env-gen.sh` | 11/11 PASS, including CN-E9/E10/E11 |
| `positive-controls-rc-dbname.mjs` | 11/11 PASS |
| `positive-controls-journal-producer.mjs` | 26/26 PASS |
| `positive-controls-emission.mjs` | 13/13 PASS |
| `positive-controls-containment.mjs` | 8/8 PASS |
| `run-end-to-end-fixture-proof.mjs` | 5/5 PASS |

The legacy independent probe set from the original CI Doctor FAIL now passes 5/5:

- combined spaces/quotes/metacharacters round-trip byte-exactly without execution;
- pin8+runtag12 identity composition is present;
- POSIX inside-repo spelling refuses;
- ordinary `C:/...` drive-letter inside-repo spelling refuses;
- relative output root is canonicalized before emission.

Live `beginUatRun({ mutating: true })` preflight probes reached the real preflight banner. Canonical db `lease_purchase_os_rc_01234567_aaaa1111bbbb` no longer produces any db-shape rejection. Wrong-runtag, missing-`UAT_RUN_ID`, and legacy non-prefix cases produce the intended compositional errors. This closes ARMAN-CI-CN-1 at the probed surface.

A consumer-semantics probe also confirmed the normal Git Bash/native-Node launch path on this host: although the generated shell emits `/c/...`, MSYS environment conversion presents `C:/...` to native Node, and both bash and Node resolve the storage marker at the same operator-supplied location. I treat that as a passing observation for the canonical bash-mediated consumption path, not as evidence of containment closure.

## Blocking residual — CI-ATLAS-CN-4: extended-length inside-repo spelling bypasses containment

The containment repair handles ordinary drive-letter spelling but not Windows extended-length spelling. Independent probe input:

```text
UAT_HOST_OUTPUT_ROOT='//?/C:/Users/scara/lane-work/ci-doctor/scratch/cicn-extended-inside'
```

That spelling is not hypothetical or merely textual. Both execution environments resolve the repository through it:

```text
bash_repo_file_visible_through_extended_spelling=yes
node_repo_file_visible_through_extended_spelling=yes
```

`realpath -m` preserves the spelling unchanged:

```text
//?/C:/Users/scara/lane-work/ci-doctor/scratch/cicn-extended-inside
```

The generator accepts it and emits:

```text
export UAT_OUTPUT_DIR=//\?/C:/Users/scara/lane-work/ci-doctor/scratch/cicn-extended-inside/freeze-rc-01234567-aaaa1111bbbb/driver-outputs
```

Probe result: `EXTENDED_PROBE_EXIT=1`, `generator_result=ACCEPTED`.

This is the same containment class as ARMAN-CI-CN-2. The repair enumerated one spelling (`C:/...`) rather than canonicalizing or rejecting the class of Windows path spellings that can denote the same local repository. The outside-repo doctrine is therefore still not enforced spelling-independently.

### Required repair direction

Do not patch only the literal `//?/C:/` shape. Use a platform-aware canonical identity comparison, or fail closed on extended/UNC spellings unless they can be canonicalized to the same local-drive form before comparison. At minimum the next repair must include positive controls for:

1. `//?/C:/...` inside-repo spelling refuses or canonicalizes then refuses;
2. backslash/native extended spelling (`\\?\C:\...` as represented by the host shell) receives the same verdict;
3. ordinary drive-letter and POSIX spellings continue to refuse inside-repo and work outside-repo;
4. emitted consumer paths remain consistent for the canonical bash-to-native-Node execution path.

## Verdict detail

- ARMAN-CI-CN-1 compositional live-driver preflight: **PASS/closed at probed surface**.
- ARMAN-CI-CN-2 spelling-independent outside-repo containment: **FAIL** — ordinary drive-letter vector repaired, extended-length bypass remains.
- ARMAN-CI-CN-3 unresolved relative emission: **PASS/closed at probed surface**.
- Overall binding machinery certification: **FAIL** until the containment canonicalization class is closed and reprobed.

This review does not evaluate the separate frozen-product `lib/rc-g24-uat-rollup.ts` ARMAN-CN-4 batch patch; that is a distinct batch item under its own dual-review channel.

## Evidence files

| file | sha256 |
|---|---|
| `lane-evidence/ci-doctor/atlas-arman-cicn-control-reproduction-2026-12-17.txt` | `41a6afe8ab081d07cfb02c9d36c1601ff8816c8e1751c62c493d9d57679943a0` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-legacy-probe-rerun-2026-12-17.txt` | `0f1e1382ab2833d34d770a8cba26a9c1fc18a773fe76c060db2b470098877dc3` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-live-preflight-probes-2026-12-17.txt` | `96416c25c8cdf3c98d7e34245a78178299c68f722bbb12a375575d688a262be1` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-extended-path-probe-2026-12-17.sh` | `4b946d91524a3e9b3abfd7a9c4a2cec164b14c879eb1659f79948351a0d93bba` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-extended-path-probe-2026-12-17.txt` | `53bf22c21b7a5a9e8f515e272022acd5f72563a6b6349e8c387631bf23a94dab` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-consumer-semantics-probe-2026-12-17.sh` | `83cd5db2f59a260d60a614ed336e29c5d95f7ce366631731743cfd5451491059` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-consumer-semantics-probe-2026-12-17.txt` | `910305f8bf9367d9b15da5548d1b24ced0442b0676ef73a2254a0c4fcc135bda` |

Machine-readable summary: `lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.json`.
