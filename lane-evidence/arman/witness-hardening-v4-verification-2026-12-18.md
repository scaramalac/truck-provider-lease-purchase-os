# ARMAN — witness-hardening v4 verification report (2026-12-18)

**Reviewer:** Arman, independent non-implementer lane.  
**Object under test:** cumulative off-branch witness-hardening patch `witness-hardening-repair-v4-2026-12-18.patch`.  
**Validation bases:** live behavioral validation at pre-batch-landing base `12edffe56eca133e93119dae8bfbbfe2df4c24c6`; post-landing static/adversarial revalidation at integration tip `6f21e4899714819c802ed8ef4ec026b8faa71121`.  
**Verdict:** **PASS for the v4 claimed scope** — the UI-G1 storage-state authentication-reuse residual is behaviorally closed, static/adversarial controls pass, and live journal integration records a fresh-authenticated machine witness. This is not a binding-run certification and does not close the already-catalogued exact-worktree/git-executable trust residuals.

## Patch identity and scope

Unless otherwise stated, sha256 values in this report are for canonical LF committed blob bytes. Windows working-tree copies can differ by CR bytes under `autocrlf=true`; those host mutations are not evidence. The initially heartbeat-reported report hash `26160224cae8ce62da4ac115e26e22a01d7de47d26d958aef5ee6ff6f2f8341b` was a pre-commit host-working-tree hash, not the canonical blob hash, and is corrected by the following heartbeat.

Patch artifact: `lane-evidence/arman/witness-hardening-repair-v4-2026-12-18.patch`  
sha256 `2bb51e66e2066ab5c964a94dcb24c6692874221d98dfafe84f6c33d5d043cda9`  
44,371 bytes, 717 LF-terminated lines, `crlf_count=0`.

`git apply --stat` summary:

```text
binding-run-operator-checklist.md      |   10 +
freeze-journal.mjs                     |   66 ++++-
git-evidence.mjs                       |   98 +++++++
positive-controls-journal-producer.mjs |  267 +++++++++++++++++++-
produce-freeze-members.mjs             |   24 +-
witness-server-app-env-ui.mjs          |   98 +++++++
6 files changed, 533 insertions(+), 30 deletions(-)
```

The v4 delta over v3 adds the following certification-relevant behavior:

1. `witness-server-app-env-ui.mjs` passes `FORCE_FRESH_AUTHENTICATION=true` to `ownerContext` and refuses any result where `fresh !== true`.
2. the helper emits `freshAuthentication: true` in its machine artifact only after fresh login;
3. `freeze-journal.mjs` refuses any server-app-env artifact without `freshAuthentication: true`;
4. the child witness environment is whitelist-narrowed rather than inheriting unrelated operator-shell variables;
5. explicit `UAT_PSQL_BIN`, `UAT_OUTPUT_DIR`, and owner-password input are mandatory for the UI witness;
6. positive controls FM-C38/FM-C39/FM-C40 cover those new gates.

## Why v4 exists: reproduced UI-G1 residual

Before v4, the v3 helper invoked `ownerContext(browser, false)`. I reproduced the residual against the live disposable server/database: with an existing `storage-state.json`, the v3 helper exited `0` and extracted `development` even though the supplied owner password was wrong.

Probe transcript: `lane-evidence/arman/arman-server-env-storage-state-probe-transcript-2026-12-18.txt`  
sha256 `a3204244b9fecaa17c6b8191bb33816b69631d4a7988d948ae2225a99be6ad21`

Key transcript facts:

```text
wrong_password_bcrypt_match=false
correct_password_bcrypt_match=true
result=v3 helper exited 0 and extracted development despite wrong password because ownerContext(forceFresh=false) reused storage-state.json
```

This was a real evidence-integrity defect: cookie reuse could satisfy a certification witness without proving possession of the current operator credential.

## Static and synthetic validation

### Apply check

Transcript: `lane-evidence/arman/arman-v4-apply-check-transcript-2026-12-18.txt`  
sha256 `e82dfa41183b54c0997a15c6e340b8cf91ddfc80ccf8a886f998d0ed52c5607a`

```text
$ git apply --check lane-evidence/arman/witness-hardening-repair-v4-2026-12-18.patch
apply_check_rc=0
patch_bytes=44371
patch_lines=717
crlf_count=0
```

The disposable validation clone was at exact base `12edffe56eca133e93119dae8bfbbfe2df4c24c6` with the patch applied in its working tree. Relevant patched-file hashes in that clone:

| file | sha256 |
|---|---|
| `witness-server-app-env-ui.mjs` | `6a25114ee29faf0c3b3cba3029c120aa8d7d71bb0cbf753b609401f352b01e27` |
| `freeze-journal.mjs` | `bf377c37510efe1f5f5465ddc9da2c23e970394ab5b2bed4c25931d0236cc562` |
| `git-evidence.mjs` | `4eee0378a4e7352ae2702eac8cfde0f103f9c82fa874244f590251ba156ab27b` |
| `positive-controls-journal-producer.mjs` | `32c78fdaa44b16fe882e05e2a60cc4ebf4b2633e686fc5ddf3b46fa114f2f707` |

Runtime inventory: Node `v24.15.0`, npm `11.12.1`, git `2.56.1.windows.2`.

### Positive controls

Log: `lane-evidence/arman/arman-positive-controls-v4-2026-12-18.log`  
sha256 `5135eff40e4dc712f4810a963c44c82b8277d975d6f6ab2722223bb9a631d2cb`

Result: **40/40 controls pass**, including:

```text
PASS FM-C38: server-env witness forces fresh authentication — reusable storage state is not evidence
PASS FM-C39: server-env child environment is whitelist-narrowed — unrelated operator environment does not leak
PASS FM-C40: server-env witness refuses missing explicit psql/output/credential configuration
```

### Independent adversarial probes

Probe script: `lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs`  
sha256 `4cf8f7895003c75130934f537a68c5fa77015eca41fe517b25e2dcf5a1f5300a`

Log: `lane-evidence/arman/arman-independent-probes-v4-2026-12-18.log`  
sha256 `b224f45b9aef54ee144bd0344ad70973da33d9a9945ab78fe31798182686bdb9`

Result: **CLOSED=10 OPEN=0 ERROR=0**. Relevant closures include operator timestamp refusal, operator-entered `serverAppEnv` refusal, wrong-kind refusal, pin-bound/sanitized checkout evidence, and server-app-env fail-closed behavior without a reachable authenticated server.

Git-evidence probe log: `lane-evidence/arman/arman-git-evidence-probes-v4-2026-12-18.log`  
sha256 `ee8a27c980967d0ce1cb849a36e4584ec3420d8095774a758ae5f5ec6eda52e1`

Result: **CLOSED=2 OPEN=0 ERROR=0** for repo-local `core.excludesFile` and `.git/info/exclude` residue-hiding controls.

### Exact-worktree residuals

Probe script after correction: `lane-evidence/arman/witness-exact-worktree-residual-probes-2026-12-18.mjs`  
sha256 `103b1edcc005f98c4fe2c91efaae5ff08eab78a75393320ca756159911023220`

Log: `lane-evidence/arman/arman-exact-worktree-probes-v4-2026-12-18.log`  
sha256 `2774d6a4d91b3e9bf71ce82ae3bd8adc26b10746ef9601fcb86f5b24388b901e`

Result:

```text
CLOSED XW-C0: positive control: clean synthetic checkout witnesses true
OPEN XW-G1: pin-bound .gitignore hides *.log residue; checkout-clean witness records true even though extra bytes exist in the worktree
CLOSED XW-G2: sparse checkout state makes checkout-clean witness false
OPEN XW-G3: PATH-inherited fake git.exe hides real untracked residue; checkout-clean witness records true
summary: CLOSED=2 OPEN=2 ERROR=0
```

These two OPEN results are expected residual doctrine boundaries, not v4 regressions. XW-G1 and XW-G3 remain open pending CTO adjudication. During v4 validation the probe initially errorred because v4 introduced a static import from `freeze-journal.mjs` to `witness-server-app-env-ui.mjs`, while the synthetic probe copied only two harness files. I diagnosed that as an incomplete probe fixture, corrected the probe to copy the helper, and reran it; the corrected results above are the ones relied on.

### Post-landing current-tip static revalidation

While this report was being assembled, the authorized staging-v2 batch landed and integration advanced to `6f21e4899714819c802ed8ef4ec026b8faa71121`. Per the treadmill doctrine I did not silently discard the completed `12edffe5` live evidence; instead I revalidated patch applicability and the non-live control suite at the new exact tip.

The current-tip validation clone was created with repo-local `core.autocrlf=input` before checkout, satisfying the CTO CRLF provenance restriction; `package.json` contained zero CR bytes before patch application. An intermediate linked-worktree attempt on this host was not relied on: it was provenance-contaminated by the host autocrlf configuration and is not evidence.

Apply/syntax transcript: `lane-evidence/arman/arman-v4-current-tip-apply-syntax-2026-12-18.txt`  
sha256 `69ac54cce8d8c4ac8dc9b5aaa92540e739fa37fb14386df613fb585172e48628`

```text
head=6f21e4899714819c802ed8ef4ec026b8faa71121
autocrlf=input
apply_check_rc=0
apply_rc=0
syntax PASS freeze-journal.mjs / produce-freeze-members.mjs / positive-controls-journal-producer.mjs / git-evidence.mjs / witness-server-app-env-ui.mjs
```

Current-tip control results:

| suite | artifact | sha256 | result |
|---|---|---|---|
| positive controls | `arman-positive-controls-v4-current-tip-2026-12-18.log` | `5135eff40e4dc712f4810a963c44c82b8277d975d6f6ab2722223bb9a631d2cb` | 40/40 PASS, rc=0 |
| independent probes | `arman-independent-probes-v4-current-tip-2026-12-18.log` | `3b9d0c93f5ce4272cafcfea67bef9dbba71e01c12e55c0bbe60cd61a242a54a5` | CLOSED=10 OPEN=0 ERROR=0 |
| git-evidence probes | `arman-git-evidence-probes-v4-current-tip-2026-12-18.log` | `5bfb6af0839568e00358f6b738b545ee21e4959c587e32a50cf6aae80a481699` | CLOSED=2 OPEN=0 ERROR=0 |
| exact-worktree probes | `arman-exact-worktree-probes-v4-current-tip-2026-12-18.log` | `d994dddf737c651ac464f3ac4f80173fb4858005c84bbf95212d3e88e6ff8999` | CLOSED=2 OPEN=2 ERROR=0; XW-G1/XW-G3 still open |

No current-tip live browser/server validation is claimed. The live behavioral evidence below remains exact to pre-landing base `12edffe5`; the post-landing evidence is static/adversarial only.

## Live behavioral validation of UI-G1 closure

Live validation used a real Next.js `16.5.1` dev server on loopback port 3110 in disposable clone `arman-patch-revalidate-v4-2026-12-18`, with disposable copies of synthetic database `lease_purchase_os_rc_7f33a19f`. The server was stopped after validation.

### Fresh-login positive, direct helper

A fresh database copy `lease_purchase_os_arman_uiw_v4_002530` was created from the source while the source had zero active connections and zero confirmed owner MFA enrollments. The direct helper invocation then exited `0`.

Stdout artifact: `lane-evidence/arman/arman-server-app-env-ui-v4-positive-2026-12-18.log`  
sha256 `a53db2d1b30d5ef02baf3b8f5d6cedcf0dcda348ad90e05a23443fe5d1155d69`  
stderr was empty, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.

```json
{"artifactType":"server-app-env-ui-witness/1","observedAt":"2026-12-18T08:30:02.250Z","mechanism":"authenticated AppShell server-rendered environment badge extraction","baseUrl":"http://127.0.0.1:3110","pageUrl":"http://127.0.0.1:3110/dashboard","serverRenderedEnvironment":"development","exactEnvironmentSpanCount":1,"freshAuthentication":true,"syntheticDevelopmentEvidenceOnly":true}
```

The critical new field is present and true: `"freshAuthentication":true`.

### Wrong-password negative in the presence of storage state

The successful positive login wrote `storage-state.json` under the same outside-repo `UAT_OUTPUT_DIR`. The helper was then invoked against the same server/database with a wrong owner-password file. It exited `1`:

```text
server-app-env UI witness fails closed: loginOwnerAs exhausted attempts
```

Artifacts:

- stdout `arman-server-app-env-ui-v4-wrongpw-negative-2026-12-18.log`, empty, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
- stderr `arman-server-app-env-ui-v4-wrongpw-negative-2026-12-18.stderr`, sha256 `f534937001b24d0fd93b06e874ea129576e298bbc4a98cbaff272a0a0b9545f0`

This is the behavioral closure of UI-G1: the v4 helper no longer accepts the pre-existing storage state as a substitute for fresh authentication. The wrong password was independently bcrypt-confirmed not to match the owner hash; the controlled correct password was bcrypt-confirmed to match.

Operational note: an earlier wrong-password attempt against the prior copy drove the database's own login-throttle boundary, after which even correct-password login attempts failed. That was product throttle behavior in a disposable fixture, not a patch defect. I therefore used fresh disposable copies for positive/journal validation rather than mutating security audit tables or weakening the fixture.

### Freeze-journal integration positive

A second fresh copy, `lease_purchase_os_arman_uiw_v4j_002530`, was used for journal integration so the wrong-password negative's throttle state could not contaminate the positive integration path. The journal was initialized at pin `12edffe56eca133e93119dae8bfbbfe2df4c24c6` and the actual `freeze-journal.mjs witness --kind server-app-env` path was executed with additional unrelated operator-shell variables deliberately present. It exited `0`.

Witness log: `lane-evidence/arman/arman-server-app-env-journal-v4-live-2026-12-18.log`  
sha256 `c00eed54b510a27e643bb2f8aed3fc1020292e2beb8a1c97224345d6c20523d9`

```text
witnessed: serverAppEnv = "development"
```

Verify log: `lane-evidence/arman/arman-server-app-env-journal-v4-verify-2026-12-18.log`  
sha256 `1cd54609b3e02810d0d5b2444d7938ec8c8b94b6edb74e5c5ca6db368d2bb056`

```json
{
 "chainIntact": true,
 "entries": 1,
 "state": {
  "serverAppEnv": "development"
 }
}
```

Copied journal: `lane-evidence/arman/arman-server-app-env-v4-live-journal-2026-12-18.json`  
sha256 `a1eda65b4d8adcb1e5b3b13e5ebb6057d3886c6024c5c86b35b01b3081aed02a`

Mechanical excerpt from the copied journal:

```json
{
  "key": "serverAppEnv",
  "value": "development",
  "witnessType": "machine",
  "kind": "server-app-env",
  "freshAuthentication": true,
  "pageUrl": "http://127.0.0.1:3110/dashboard"
}
```

### Server and containment evidence

Server log copy: `lane-evidence/arman/arman-server-app-env-v4-server-log-2026-12-18.log`  
sha256 `b5a588509d00054630158859fb63ecfa57db2c1f32bed52d7eee6d423b532f7b`

Containment artifact: `lane-evidence/arman/arman-server-app-env-v4-containment-2026-12-18.txt`  
sha256 `45ef39c4d8d5a49c3f7877cd60a1bc0d02dd2727514ce54d1849f24064355f86`

Final confirmed-owner-MFA counts:

```text
lease_purchase_os_rc_7f33a19f confirmed_mfa=0
lease_purchase_os_arman_uiw_rc_232615 confirmed_mfa=1
lease_purchase_os_arman_uiw_v4_002530 confirmed_mfa=1
lease_purchase_os_arman_uiw_v4j_002530 confirmed_mfa=1
```

The source database remained unchanged with count `0`. Disposable copies were left in place for forensic review, consistent with prior lane practice. The Next dev server was terminated after evidence capture.

## Honest residual scope

This report certifies only the executed v4 scope:

- PASS: `server-app-env` UI witness forces fresh authentication rather than storage-state reuse;
- PASS: wrong password fails closed even when a storage-state file exists;
- PASS: fresh-authenticated positive extraction works end-to-end against a real loopback dev server and disposable synthetic database;
- PASS: freeze-journal integration records the machine witness and chain verification succeeds;
- PASS: static positive controls and independent adversarial probes enumerated above.

Not certified / still open:

1. **XW-G1 remains OPEN:** pin-bound `.gitignore` can hide extra worktree bytes from the git-status-derived cleanliness invariant.
2. **XW-G3 remains OPEN:** PATH-inherited fake `git.exe` can subvert the git evidence channel. The v4 child-environment whitelist still necessarily passes `PATH`; it is not a git-executable trust solution.
3. Live behavior was validated only on a **Next dev server** at pre-landing base `12edffe5`, and only for extracted value `development`; no production build, `next start`, other `APP_ENV` value, or post-landing product tree was live-exercised. Post-landing validation is static/adversarial only.
4. The patch is staged/review-ready only. It has not landed and authorizes nothing.
5. `ownerContext` still defaults to reusable storage for ordinary callers; the certification witness path now forces fresh authentication, but this report does not audit every non-certification UAT caller.
6. Cosmetic documentation defect noticed during review: the `freeze-journal.mjs` command-header comment still says `server-app-env` “captures spawning-shell APP_ENV”, while the implementation and operator checklist correctly describe server-rendered badge extraction. This is documentation drift in the staged patch, not a behavioral validation failure; it should be corrected before or during landing review.
7. `next-env.d.ts` was modified by the dev server inside the disposable validation clone only. It was not committed and is not part of the patch.

No product or harness bytes were committed. All lane outputs are confined to `lane-evidence/arman/`.
