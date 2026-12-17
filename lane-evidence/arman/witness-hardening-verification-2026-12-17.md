# ARMAN — witness-hardening verification + staged repair patch (2026-12-17)

**Reviewer:** Arman (independent non-implementer lane)  
**Branch state at execution:** local lane HEAD `d1847fd2094a2a70f60a229829164235874b31c6`; canonical harness bytes unchanged from the reviewed integration state. New CTO canon through `management-directive-2026-12-17-canon.md` was read from `origin/devin/phase11-ancillary-election-consent` before this report.  
**Mission scope:** witness-hardening backlog: checkout-clean pin binding, mark timestamp self-assertion, serverAppEnv procedural status, plus residual input-boundary verification.  
**Bottom line:** the already-landed CI-FM-1/2/3 cheap repairs independently reproduce as closed. Four residual witness-input openings reproduced at baseline. I constructed an off-branch staged repair patch; it apply-checks clean, syntax-checks, passes **32/32 positive controls**, and closes **9/9 independent probes** in the patched validation worktree. The live server positive path for the new authenticated UI witness was **not executed** (no live DB-backed owner login available in this lane), so the patch is review-ready but must not yet be represented as live-execution-certified.

## Baseline canonical bytes reviewed

Canonical LF blob sha256 (`git show HEAD:<path> | sha256sum`):

| file | sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` | `3cd524dcd1a86dc83189bfef871343e360490b19f649805e080c04aaa624727c` |
| `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs` | `099ac298c659b12574bb698aaa16dadd52ca3cfc4615989c63481376f98aec73` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs` | `d7c8a02461e8823debf4e7fb8cec8a5411996dddb3479924fa9a16551e23ea54` |
| `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md` | `4300956f41105383479c27061a07da6cd8008db7373d33b8b44540f56afe4484` |

## Baseline reproduction

Atlas's control suite at baseline was executed in this lane before patch construction:

- `node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs` => rc=0, **26/26 PASS**.
- Raw output: `lane-evidence/arman/witness-positive-controls-journal-producer-2026-12-17.txt`, sha256 `5880a824115e0b1fd67cd80d1518cdb48138e2c800e2007979250ff67c5ed2fb`.

Arman's independent probe script then reproduced the boundary state directly:

- Script: `lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs`, current sha256 `49e043dea792a631397c19b8fe2e8d4023ae914549a39d569b054ed1fa357625`.
- Baseline raw output: `lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.txt`, sha256 `b35c732a6fcd3ede298d115081b4019eaa8898e55f28f53927d719bd628dbe89`.
- Baseline result: **CLOSED=5, OPEN=4, ERROR=0**.

Closed at baseline and independently reprobed:

1. cross-pin checkout-clean witness refuses (`FM-V3` / `CI-FM-1` binding present);
2. missing `observed.headSha` refuses (`CI-FM-1` closed);
3. `createdAt` header mutation breaks the genesis-bound chain (`CI-FM-2` closed);
4. ancient lifecycle timestamps refuse as fabrication-class (`FM-V4` bounded control present);
5. a valid chain-consistent fixture passes the upstream input gates and reaches the later explicit-psql refusal, so the fixture probes are not vacuously rejecting everything.

Open at baseline:

### ARMAN-WIT-1 — lifecycle mark values remain operator-supplied

`freeze-journal.mjs mark --value <rfc3339>` accepted operator-selected values for `startedAt`, `migrationStartedAt`, `migrationFinishedAt`, and `seedFinishedAt` even though no provisioning command executed. The existing ordering/lifetime checks constrain the values but do not make them machine-observed execution boundaries. This is the remaining cheap part of Viktor's FM-V4 mark-self-assertion concern.

### ARMAN-WIT-2 — `serverAppEnv` omitted from the journal certification-key input boundary

`freeze-journal.mjs fact --key serverAppEnv --value staging` was accepted at journal input. The producer later rejects it because it is not machine-witnessed, so this was not a direct certification bypass, but the journal's own witness-only doctrine was inconsistent and needlessly allowed a run-poisoning immutable entry.

### ARMAN-WIT-3 — producer checked `type=machine` but not the witness `kind`

A chain-valid fixture whose `checkoutCleanAtStart` witness had `type: machine` but `kind: forged-kind` passed witness validation and reached the later psql gate. Machine type alone does not evidence that the required computation ran. The same missing kind check applied to scan scalar provenance.

### ARMAN-WIT-4 — `server-app-env` was shell capture, not server-process evidence (FM-V5)

The baseline witness succeeded with no server process, readiness check, authentication, or server-rendered evidence input; it simply recorded `process.env.APP_ENV` in the shell running the witness command. That is exactly the procedural same-shell binding Atlas/Viktor documented, not a cryptographic or behavioral property of the request server.

## Staged off-branch repair patch

Patch artifact: `lane-evidence/arman/witness-hardening-repair-2026-12-17.patch`  
Patch sha256: `2de16a03a61401f30499de500ff30f1556d4462130e2c470be93ee58fb96ff97`  
Generator used to construct the patch reproducibly: `lane-evidence/arman/generate-witness-hardening-patch-2026-12-17.py`, sha256 `cddd7535ec143bcd93409953f3dac3a9b515d889b51819b88e4ca0e651bcfc29`

The patch is staged only. It does not land in the freeze branch and modifies no product surface in this lane.

Patch mechanisms:

1. **Lifecycle timestamps:** explicit `--value` is refused for `startedAt`, `migrationStartedAt`, `migrationFinishedAt`, and `seedFinishedAt`; those keys are machine-captured at mark invocation. Non-lifecycle operator timestamps retain RFC3339 validation.
2. **Input-boundary consistency:** `serverAppEnv` is added to certification-shaping keys that `fact` refuses.
3. **Witness-kind binding:** `produce-freeze-members.mjs` requires exact kinds: `checkout-clean`, `db-absent`, `db-present`, `server-app-env`, and `harness-scan` for scan scalars.
4. **Server environment witness:** `server-app-env` no longer reads the operator shell. A new helper `witness-server-app-env-ui.mjs` authenticates to the running UAT server through the existing harness browser login path and extracts the exact server-rendered AppShell environment badge. That badge is supplied by `app/(authenticated)/layout.tsx` from the server process's own `process.env.APP_ENV`. Missing, ambiguous, unauthenticated, or unreachable server evidence fails closed.
5. **Checklist doctrine:** the operator checklist is updated to describe server-rendered evidence rather than same-shell capture.

## Patch validation actually executed

Validation was performed in detached scratch worktree `C:\Users\scara\lane-work\arman-patch-test`; no freeze-branch harness bytes were modified.

| validation | result |
|---|---|
| `git apply --check lane-evidence/arman/witness-hardening-repair-2026-12-17.patch` | PASS |
| `node --check` on patched `freeze-journal.mjs`, `produce-freeze-members.mjs`, `witness-server-app-env-ui.mjs`, `positive-controls-journal-producer.mjs` | PASS |
| patched `positive-controls-journal-producer.mjs` | **32/32 PASS**, rc=0 |
| patched Arman independent probes | **CLOSED=9, OPEN=0, ERROR=0**, rc=0 |
| direct negative server witness probe | fail-closed through the UI witness path |

Evidence hashes:

| artifact | sha256 |
|---|---|
| patched control output `witness-hardening-patch-positive-controls-2026-12-17.txt` | `242c74431197b66029df8379d568f1eb96408ed7e8b9d19f4cf138d54cfb3fcf` |
| patched independent-probe output `witness-hardening-patch-independent-probes-2026-12-17.txt` | `bd8bec58521000868853a5f136a0bdd4fb748ea7c8303140bdb181787f3d6ec0` |
| direct negative server witness output `witness-server-env-negative-probe-2026-12-17.txt` | `743dd24c5631a794de759478a1e41c657064b67a708ce7cb970827d4a6e933f5` |

The direct negative probe output is:

```text
freeze-journal fails closed: server-app-env UI witness failed: server-app-env UI witness fails closed: spawnSync psql ENOENT
rc=2
```

That is nonvacuous in one important respect: the witness traversed the new UI-witness implementation and failed inside the browser/login/MFA machinery (`psql` unavailable), rather than shell-capturing `APP_ENV` or failing at module import. It is **not** positive server-environment extraction evidence.

Honesty note: the first direct negative probe attempt was vacuous because `mktemp` created the journal path and `init` correctly refused overwrite. I corrected the setup (create path name, remove file, then initialize) and reran; only the corrected artifact above is evidence.

## Explicitly not claimed

Per the management directive's live-firing doctrine, control-suite green is not execution-viable proof. I do **not** claim the new server-rendered APP_ENV witness succeeds end-to-end against a live authenticated server. That positive path requires a running DB-backed UAT server, current owner credentials/MFA material, and explicit psql configuration. This lane had a loopback HTTP 200 at `127.0.0.1:3110` but no psql/client credentials sufficient to complete the harness login path. The patch's positive evidence is therefore limited to extraction-contract controls FM-C31/FM-C32 and fail-closed integration behavior. Live positive verification remains required before any binding reliance.

## Residual reviewer notes

1. Machine-time lifecycle marks remove explicit timestamp self-assertion but remain operator-invoked boundaries; they are not causally bound to migration/seed process completion. A future `freeze-step` command wrapper could journal start/finish around the actual child process and capture transcripts atomically.
2. Journal authenticity remains procedural: a fully hand-crafted chain-consistent journal can still fabricate machine-typed entries. The patch shrinks input-validation holes; it does not solve cryptographic witness authenticity.
3. The server-rendered badge is behavioral server evidence, but it depends on the authenticated AppShell rendering path. If that UI surface changes, the witness must fail closed and the patch/control suite must be updated.
4. The helper intentionally dynamic-imports `playwright`/`harness2` inside `main()` so FM-C31/FM-C32 can test the extraction contract without browser installation.

## Reproduction

Baseline:

```bash
cd C:\Users\scara\lane-work\arman
node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs
```

Patch validation shape:

```bash
git worktree add --detach C:\Users\scara\lane-work\arman-patch-test HEAD
cd C:\Users\scara\lane-work\arman-patch-test
git apply C:\Users\scara\lane-work\arman\lane-evidence\arman\witness-hardening-repair-2026-12-17.patch
node --check lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs
node --check lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs
node --check lane-evidence/atlas/uat-execution/harness/witness-server-app-env-ui.mjs
node --check lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
node lane-evidence/arman/witness-hardening-independent-probes-2026-12-17.mjs
```
