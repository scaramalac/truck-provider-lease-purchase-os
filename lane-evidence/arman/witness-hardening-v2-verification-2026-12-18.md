# ARMAN — witness-hardening v2 verification + staged cumulative repair patch (2026-12-18)

**Reviewer:** Arman, independent non-implementer lane.  
**Validation target:** `origin/devin/phase11-ancillary-election-consent` at exact commit `2cb59a754f64ab44075299dc4eccd2e1739be7f6` (`cto: publish exact assembly window authorization`). Harness bytes at that tip were identical to the lane bytes used as patch base (`git diff --name-only HEAD origin/devin/phase11-ancillary-election-consent -- lane-evidence/atlas/uat-execution/harness` produced no paths).  
**Freeze posture:** no harness/product bytes were modified in the lane clone. Patch construction and validation occurred only in external disposable copies; evidence lands only in `lane-evidence/arman/`.

## Bottom line

The v2 staged patch is **review-ready and mechanically validated in a disposable clone**, subject to the explicit limits below.

Executed validation results:

- `git apply --check`: **PASS** against exact target commit `2cb59a754f64ab44075299dc4eccd2e1739be7f6`.
- `node --check` on all five patched/new executable harness files: **PASS**.
- Patched positive controls: **36/36 PASS**, rc=0.
- Patched Arman independent witness probes: **CLOSED=10, OPEN=0, ERROR=0**, rc=0.
- Patched Arman git-evidence probes: **CLOSED=2, OPEN=0, ERROR=0**, rc=0.

This is a **scoped staged-patch verification PASS**, not a live-binding-run certification. In particular, the live positive authenticated server-rendered APP_ENV extraction path remains **unexecuted** in this lane, as it was for v1.

## Patch artifact and lineage

Patch artifact: `lane-evidence/arman/witness-hardening-repair-v2-2026-12-18.patch`  
Patch sha256: `7b328e83909cfd58f3a99f30ebb7910ea90d61ef42d5ebd432da4f68110ae8b3`  
Patch shape: canonical LF unified diff, 591 lines, six paths.

This v2 patch is a **cumulative replacement patch against the unpatched target tip**, not an incremental patch to apply after the 2026-12-17 v1 patch. It includes the v1 witness-input hardening plus the v2 git-evidence hardening.

Paths changed/added:

1. `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md`
2. `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs`
3. `lane-evidence/atlas/uat-execution/harness/git-evidence.mjs` (new)
4. `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs`
5. `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs`
6. `lane-evidence/atlas/uat-execution/harness/witness-server-app-env-ui.mjs` (new)

### Patch-generation integrity note

The first v2 diff attempt failed `git apply --check` because Windows `core.autocrlf=true` working-tree bytes were mixed with Python text-mode writes. That produced CRLF final files and whole-file replacement hunks. I discarded that artifact, normalized the external base/final patchwork trees to canonical LF semantics matching repository index blobs, regenerated with `diff -ruN`, normalized only the `a/`/`b/` labels by byte substitution, and verified the resulting patch has **0 CRLF bytes**. The hash above is for the regenerated canonical artifact, not the corrupt first attempt.

## v1 mechanisms retained in the cumulative patch

1. Lifecycle mark keys (`startedAt`, `migrationStartedAt`, `migrationFinishedAt`, `seedFinishedAt`) refuse operator-supplied `--value`; they are machine-captured at mark invocation.
2. `serverAppEnv` is a certification-shaping key and cannot be operator-entered through `fact`.
3. Producer witness validation requires exact witness kinds rather than accepting bare `type: machine`.
4. `server-app-env` no longer shell-captures `process.env.APP_ENV`; it invokes the authenticated server-rendered AppShell badge witness helper and fails closed on login/readiness/extraction/ambiguity failure.
5. Operator checklist language is updated to describe server-rendered evidence rather than same-shell capture.

## v2 git-evidence mechanisms added

The v2 hardening addresses the reproduced class in which checkout-clean evidence measured operator-controlled git configuration rather than the repository.

1. New shared `git-evidence.mjs` helper executes git with a constructed minimal environment instead of inheriting the operator shell wholesale.
   - `GIT_CONFIG_NOSYSTEM=1` and `GIT_TERMINAL_PROMPT=0` are set explicitly.
   - inherited `GIT_*` variables are absent by construction because the environment is whitelist-constructed.
   - only required process variables such as `PATH`, `SystemRoot`, `TEMP`, and `TMP` propagate.
2. Evidence-status semantics are pinned explicitly on the command line:
   - `status.showUntrackedFiles=all`
   - `status.ignoreSubmodules=none`
   - `core.fsmonitor=false`
   - `core.untrackedCache=false`
   - `core.excludesFile=` (empty, so mutable configured exclude files cannot hide residue)
3. `git status` evidence uses `--porcelain=v1 --untracked-files=all --ignore-submodules=none` in both the checkout witness and producer provenance.
4. `.git/info/exclude` is inspected directly. Active non-comment directives are treated as dirty evidence (`MUTABLE-EXCLUDE ...`) because that file is mutable git metadata outside the pin and cannot be disabled by command-line config.
5. `freeze-journal.mjs` checkout-clean witness and `produce-freeze-members.mjs` harness provenance both consume the same sanitized helper rather than raw `spawnSync('git', ...)` semantics.
6. Positive controls FM-C33 through FM-C36 cover inherited `GIT_CONFIG_*`, live checkout witness behavior under hostile env, repo-local `core.excludesFile`, and `.git/info/exclude` respectively.

## Exact patched byte hashes

Measured in the patched disposable validation clone at target commit `2cb59a754f64ab44075299dc4eccd2e1739be7f6`:

| patched file | sha256 |
|---|---|
| `freeze-journal.mjs` | `ca66e9ecaac347d0a9a6de7f815f2789d03af63a973bcae8e52852321ec4bf64` |
| `git-evidence.mjs` | `4b9772612905e00d8a58c8af5bcd471fba8f2af3f9eb020b74f0d48301d3c36f` |
| `produce-freeze-members.mjs` | `7b3fc2eed534664f0a9a62d5f1190182174a84ccabe2c0d8a6bd293ce571f735` |
| `positive-controls-journal-producer.mjs` | `56345169741458c836b4149e7e6675682aef841fe77bd7485ffd51409f028304` |
| `witness-server-app-env-ui.mjs` | `2d1fe9e3968db542ea70bf25e59bb8f999ed821448874c42265b74fb52fb26b5` |

All five files had 0 CRLF bytes in the patched validation clone.

## Mechanical evidence artifacts

| artifact | sha256 | result |
|---|---|---|
| `arman-positive-controls-v2-2026-12-18.log` | `f1068ac182c1dac321ca366b324509481b3b4bf1c71a84299488f98a51aa56b8` | 36/36 PASS |
| `arman-independent-probes-v2-2026-12-18.log` | `8199a77fb31015e5fb8c1d39e86f20215bf1e7587552e16d8a3d9ad98eaace0d` | CLOSED=10 OPEN=0 ERROR=0 |
| `arman-git-evidence-probes-v2-2026-12-18.log` | `1faf5d3c02f14bae7b844b6864869e22f09ce393489e1c5a14d7693ef47813c7` | CLOSED=2 OPEN=0 ERROR=0 |
| `witness-hardening-independent-probes-2026-12-17.mjs` | `4cf8f7895003c75130934f537a68c5fa77015eca41fe517b25e2dcf5a1f5300a` | probe script |
| `witness-hardening-git-evidence-probes-2026-12-18.mjs` | `7804598dcc596dd1a8602b34346e3375a5c1e0dfe666ff37c291eba74dc4e2c4` | probe script |

The positive-control output ends:

```text
PASS FM-C33: git evidence environment is sanitized — operator GIT_CONFIG cannot hide untracked residue
PASS FM-C34: checkout-clean witness sees untracked residue despite hostile git environment
PASS FM-C35: git evidence pins core.excludesFile — repo-local configured excludes cannot hide residue
PASS FM-C36: checkout-clean witness treats active .git/info/exclude directives as dirty evidence

36/36 controls pass
```

The independent probe output ends:

```text
CLOSED WIT-G5: checkout-clean witness uses pinned/sanitized git evidence semantics and names the untracked residue
CLOSED WIT-G4: server-app-env witness no longer shell-captures: without a reachable authenticated server it fails closed

summary: CLOSED=10 OPEN=0 ERROR=0
```

The git-evidence probe output is:

```text
CLOSED WIT-G6: core.excludesFile is pinned empty for evidence; repo-local configured excludes cannot hide the untracked residue probe
CLOSED WIT-G7: active .git/info/exclude directives are surfaced as dirty evidence and name the residue-hiding directive

summary: CLOSED=2 OPEN=0 ERROR=0
```

## Adversarial probes closed by v2

- **WIT-G5:** inherited `GIT_CONFIG_COUNT`/`GIT_CONFIG_KEY_0=status.showUntrackedFiles`/`GIT_CONFIG_VALUE_0=no` no longer hides untracked residue. The witness records false and names the probe file.
- **WIT-G6:** repo-local `core.excludesFile` pointing at an operator-written exclude file no longer hides untracked residue because evidence commands pin `core.excludesFile` empty. The probe first verifies non-vacuously that raw unhardened git status does hide the residue.
- **WIT-G7:** an active `.git/info/exclude` directive no longer silently hides residue without trace. Even though git status itself still honors that file, the witness independently inspects it, marks checkout cleanliness false, and names the active directive as `MUTABLE-EXCLUDE` evidence. The probe again verifies non-vacuously that raw unhardened git status hides the residue.

## Validation-environment cleanliness checks

After probe execution in the disposable clone:

- `git rev-parse HEAD` remained `2cb59a754f64ab44075299dc4eccd2e1739be7f6`.
- Probe residue files `000-arman-*` / `000-fm-c3*` were absent.
- repo-local `core.excludesFile` was restored/unset.
- active `.git/info/exclude` directives were restored to the inert default set: none.
- `git status` showed only the six intended patch modifications/additions. The three `.log` validation transcripts are ignored by the repository's pin-bound `*.log` rule but were copied into `lane-evidence/arman/` as evidence.

## Explicitly not claimed / residual scope boundaries

1. **Live UI-witness positive path still unexecuted.** I do not claim successful end-to-end extraction of a server-rendered APP_ENV badge from a live authenticated DB-backed server. The evidence here proves extraction-contract controls and fail-closed behavior without a reachable authenticated server. A live positive execution remains required before binding reliance on that witness.
2. **Witness authenticity remains procedural.** A sufficiently sophisticated operator can still hand-craft chain-consistent machine-typed journal entries. This patch closes input-validation and evidence-environment channels; it does not provide cryptographic witness authenticity.
3. **Lifecycle marks remain operator-invoked.** They are machine-clock captured, but they are not causally bound to actual migration/seed child-process execution. A future `freeze-step` wrapper remains the stronger design.
4. **Pin-bound `.gitignore` semantics remain operative.** The patch does not redefine ordinary ignored files as dirt. This means residue matching the repository's pin-bound ignore rules (for example `*.log`) is still outside the current checkout-clean invariant. Replacing that inherited semantics with an adjudicated exact whitelist of admissible operational ignored paths (for example `node_modules`) is a separate doctrine decision, not something this lane unilaterally imposed.
5. **Exact-worktree completeness is not fully certified.** The patch hardens status evidence inputs, but does not by itself prove absence of sparse-checkout/partial-checkout semantics or a compromised/malicious `git` executable earlier in `PATH`. Those are separate residual trust-boundary items if the coordinator chooses to require exact executable pinning and full tree-inventory verification.
6. **No batch landing is implied.** This patch remains staged evidence only. It must go through the CTO batch channel and dual-review process.

## Reproduction commands

Validation clone construction and patch application:

```bash
git clone --shared --no-checkout C:/Users/scara/lane-work/arman C:/Users/scara/lane-work/arman-patch-revalidate-v2-2026-12-18
cd C:/Users/scara/lane-work/arman-patch-revalidate-v2-2026-12-18
git checkout --detach 2cb59a754f64ab44075299dc4eccd2e1739be7f6
git apply --check C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-repair-v2-2026-12-18.patch
git apply C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-repair-v2-2026-12-18.patch
```

Syntax validation:

```bash
node --check lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs
node --check lane-evidence/atlas/uat-execution/harness/git-evidence.mjs
node --check lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs
node --check lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node --check lane-evidence/atlas/uat-execution/harness/witness-server-app-env-ui.mjs
```

Behavioral validation:

```bash
node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs
node C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-git-evidence-probes-2026-12-18.mjs
```
