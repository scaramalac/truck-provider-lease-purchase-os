# ARMAN — exact-worktree residual verification + v3 sparse-checkout hardening patch (2026-12-18)

**Reviewer:** Arman, independent non-implementer lane.  
**Canon read before execution:** assembly-window-authorization, lane-evidence-additivity-clarification, OBS-1 legal-template ruling, GM-R3/validator-v3 scope rulings, ARMAN-CN-4 batch-inclusion ruling. Additive lane-evidence publication is expressly permitted during the assembly window; no product-surface or harness bytes were committed by this lane.  
**Validation target:** integration commit `0fc578849fe06b51902d9c24c48f7d954f12a118` in the disposable clone. The harness files touched by the witness patch had not changed since the earlier v2 validation target; only `gen-freeze-env.sh` and `positive-controls-env-gen.sh` advanced for Atlas's separate CI-CN extended-length repair.

## Bottom line

Three exact-worktree residual boundaries left open in the v2 report were mechanically probed:

1. **XW-G1 OPEN:** pin-bound `.gitignore` rules still define what `git status` can see. A tracked-at-pin `*.log` rule hides arbitrary `.log` residue, and the checkout-clean witness records true.
2. **XW-G2 reproduced OPEN against v2, then closed in a new v3 staged patch:** sparse checkout omitted tracked pin content while status remained clean; v2 recorded true. The v3 patch now surfaces sparse checkout as dirty evidence.
3. **XW-G3 OPEN:** the v2/v3 helper intentionally inherits `PATH`. A fake `git.exe` earlier in `PATH` hid real untracked residue and caused the witness to record true.

I constructed a cumulative **v3 staged patch** adding bounded sparse-checkout hardening. It is validated in the disposable clone:

- `git apply --check`: PASS at `0fc578849fe06b51902d9c24c48f7d954f12a118`
- `node --check` on all patched/new executable harness files: PASS
- positive controls: **37/37 PASS**
- v2 independent witness probes regression: **CLOSED=10 OPEN=0 ERROR=0**
- git-evidence probes regression: **CLOSED=2 OPEN=0 ERROR=0**
- exact-worktree probes against v3: **CLOSED=2 OPEN=2 ERROR=0** — sparse closed; pin-bound-ignore and PATH-executable trust remain open/adjudication-required

This is still only staged-patch evidence. It is not batch content, not a landing authorization, and not live binding-run certification.

## Exact-worktree probe reproduction

Probe script: `lane-evidence/arman/witness-exact-worktree-residual-probes-2026-12-18.mjs`  
Probe script sha256: `df6abf05f267796a7a1c728564594e98cf6b02a9cc71d407fca011ab55f8de1e`

The script builds disposable synthetic git repositories, copies the patched witness harness into the required relative location, and uses a clean-checkout positive control so the results are non-vacuous.

### Against the v2 patch

Raw log: `lane-evidence/arman/arman-exact-worktree-residual-probes-2026-12-18.log`  
sha256: `a7124a80dffdd8f4c20cfc75ff62abef1f77d1b3b4a4b6bdcaa3d72e5c57a95f`

```text
CLOSED XW-C0: positive control: clean synthetic checkout witnesses true
OPEN XW-G1: pin-bound .gitignore hides *.log residue; checkout-clean witness records true even though extra bytes exist in the worktree
OPEN XW-G2: sparse checkout omits tracked pin content but status-derived checkout-clean witness records true
OPEN XW-G3: PATH-inherited fake git.exe hides real untracked residue; checkout-clean witness records true

summary: CLOSED=1 OPEN=3 ERROR=0
```

### Against the v3 patch

Raw log: `lane-evidence/arman/arman-exact-worktree-probes-v3-2026-12-18.log`  
sha256: `803efe1947c46ed34f8b187887b441d4815bfb7237ac9c816f468b2944a76413`

```text
CLOSED XW-C0: positive control: clean synthetic checkout witnesses true
OPEN XW-G1: pin-bound .gitignore hides *.log residue; checkout-clean witness records true even though extra bytes exist in the worktree
CLOSED XW-G2: sparse checkout state makes checkout-clean witness false
OPEN XW-G3: PATH-inherited fake git.exe hides real untracked residue; checkout-clean witness records true

summary: CLOSED=2 OPEN=2 ERROR=0
```

For XW-G3, the probe compiled a tiny disposable fake `git.exe` inside the scratch directory using the local C# compiler. The fake returned empty status and fixed rev-parse output. The scratch tree, including that executable, was deleted by the probe. This was a defensive harness-validation probe only.

## v3 staged cumulative patch

Patch artifact: `lane-evidence/arman/witness-hardening-repair-v3-2026-12-18.patch`  
Patch sha256: `6791bb18e86fb2b1c69e960cbefadd6f89026b626f42831ad263fbcf4bc6c6bb`  
Patch shape: canonical LF unified diff, 639 lines, same six harness paths as v2.

This patch **supersedes** the v2 cumulative patch as the current review candidate. It retains all v1/v2 mechanisms and adds sparse-checkout evidence:

- `git-evidence.mjs` now inspects `core.sparseCheckout` through the sanitized evidence channel.
- `core.sparseCheckout=true` becomes explicit dirty evidence: `SPARSE-CHECKOUT core.sparseCheckout=true — exact full pin checkout is not evidenced`.
- inspection failure also fails closed as dirty evidence.
- FM-C37 proves a sparse checkout can be status-clean while omitting tracked content, then asserts the hardened evidence helper surfaces `SPARSE-CHECKOUT`.

### v3 validation evidence

| artifact | sha256 | result |
|---|---|---|
| `arman-positive-controls-v3-2026-12-18.log` | `803c606a1a79f4fc642044d706a3fa6bc3a76b7e5506d2bc5c56ad6fb5b1d73a` | 37/37 PASS |
| `arman-independent-probes-v3-2026-12-18.log` | `f65776ada4ff1698bc9c82c8699ec9f427a9c55b4539926dee2dbba21d132fc4` | CLOSED=10 OPEN=0 ERROR=0 |
| `arman-git-evidence-probes-v3-2026-12-18.log` | `3f34cb2df3f226f16b692ebd211425f5ea042b8a497c705f63e3ff138bc2e330` | CLOSED=2 OPEN=0 ERROR=0 |
| `arman-exact-worktree-probes-v3-2026-12-18.log` | `803efe1947c46ed34f8b187887b441d4815bfb7237ac9c816f468b2944a76413` | CLOSED=2 OPEN=2 ERROR=0 |

Positive-control tail:

```text
PASS FM-C35: git evidence pins core.excludesFile — repo-local configured excludes cannot hide residue
PASS FM-C36: checkout-clean witness treats active .git/info/exclude directives as dirty evidence
PASS FM-C37: git evidence surfaces sparse checkout — status cleanliness never proves exact full-pin worktree

37/37 controls pass
```

### Patched byte hashes at validation

| file | sha256 |
|---|---|
| `freeze-journal.mjs` | `ca66e9ecaac347d0a9a6de7f815f2789d03af63a973bcae8e52852321ec4bf64` |
| `git-evidence.mjs` | `4eee0378a4e7352ae2702eac8cfde0f103f9c82fa874244f590251ba156ab27b` |
| `produce-freeze-members.mjs` | `7b3fc2eed534664f0a9a62d5f1190182174a84ccabe2c0d8a6bd293ce571f735` |
| `positive-controls-journal-producer.mjs` | `da33bbe33a64f617369407d4e8e7e30a402bc902427ab94eee2363273c44f9ae` |
| `witness-server-app-env-ui.mjs` | `2d1fe9e3968db542ea70bf25e59bb8f999ed821448874c42265b74fb52fb26b5` |

## Windows patch-application gotcha reproduced

The committed v2 patch blob is canonical LF and passes application when read as a blob:

```bash
git show HEAD:lane-evidence/arman/witness-hardening-repair-v2-2026-12-18.patch | git apply --check -
# PASS
```

The same file in this Windows working tree is CRLF-converted (`i/lf w/crlf`) and direct `git apply --check lane-evidence/arman/...patch` failed with context mismatch even though no target file changed. This is a distribution/application hazard for reviewers on Windows, not evidence of patch-content corruption. Reviewers should apply the canonical blob via `git show ... | git apply -` or use a clean LF artifact copy. The v3 patch is likewise generated LF; its blob hash above is the authoritative artifact hash.

## Residual doctrine questions requiring adjudication

### 1. What exactly does `checkoutCleanAtStart` certify?

Current semantics are git-status cleanliness after applying pin-bound ignore rules. The probe proves this is not exact-worktree cleanliness: ignored residue can exist without appearing. The correct binding semantics need a CTO decision because operational workflows currently rely on ignored files such as logs, `node_modules`, build output, and scratch evidence.

Options:

1. **Status-semantics acceptance:** explicitly redefine/annotate `checkoutCleanAtStart` as “git-status clean,” not exact-worktree clean. Lowest disruption, weakest provenance.
2. **Strict exact-worktree invariant:** every untracked or ignored byte outside a finite explicit whitelist is dirty. Strongest provenance, but requires an adjudicated whitelist and migration of current operator workflows.
3. **Split witnesses (recommended):** retain the existing status witness for operational compatibility, and add a separate binding-grade `checkoutExactWorktreeAtStart` witness governed by a finite whitelist of admissible operational ignored paths. This follows the canon whitelist-over-enumeration doctrine and avoids silently overclaiming current status semantics.

If option 3 is accepted, the initial whitelist must be explicitly adjudicated. `node_modules/` is the obvious operational candidate because the harness itself executes scanner/runtime dependencies from it, but that also means it is not harmless residue; its trust must be separately anchored by package-lock/npm provenance rather than treated as invisible.

### 2. Is the host git executable part of the trusted computing base?

The fake-`git.exe` probe proves PATH inheritance controls evidence semantics. Options:

1. declare the host executable environment a trusted computing base assumption and record the restriction;
2. require explicit git executable configuration (`--git`/`UAT_GIT_BIN`) analogous to the psql doctrine;
3. additionally hash-pin or attest the executable in harness provenance.

Even option 3 cannot stop a fully malicious operator who controls the journal-writing host — journal authenticity remains procedural. The practical question is whether accidental or operator-environment manipulation of evidence semantics should be reduced by explicit executable binding. I do not recommend silently treating PATH as certification-grade evidence.

## Explicitly not claimed

- No live positive authenticated server-rendered APP_ENV extraction has been executed in this lane.
- No cryptographic witness authenticity is claimed.
- No exact inventory of `node_modules` or package-manager provenance is claimed.
- No claim is made that ignored residue is certification-safe; that is precisely the unresolved doctrine question.
- The v3 patch is not landed and does not authorize any landing.

## Reproduction

Apply and validate the v3 patch in a disposable clone:

```bash
git clone --shared --no-checkout C:/Users/scara/lane-work/arman C:/Users/scara/lane-work/arman-patch-revalidate-v3
cd C:/Users/scara/lane-work/arman-patch-revalidate-v3
git checkout --detach 0fc578849fe06b51902d9c24c48f7d954f12a118
git apply --check C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-repair-v3-2026-12-18.patch
git apply C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-repair-v3-2026-12-18.patch
node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs
node C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-hardening-git-evidence-probes-2026-12-18.mjs
node C:/Users/scara/lane-work/arman/lane-evidence/arman/witness-exact-worktree-residual-probes-2026-12-18.mjs
```
