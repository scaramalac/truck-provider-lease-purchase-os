# PLUTO — independent composed-tree pre-landing review of replacement staging `ecd594c6` (2026-12-18)

Reviewer claim: `lane-evidence/pluto/heartbeats.md`, assignment `composed-tree-ecd594c6`, started 2026-12-18T07:39Z after Release Tester's lock, composition record, and section-5 narrative were visible.

## Verdict: HOLD — composition exact and exact-byte validation substantively green, but final composed-tree PASS is withheld for procedural evidence gaps

This is **not a product-byte FAIL** and does not require staging mutation or rebuild. Pluto independently reproduced the exact composition and the critical validation gates, including the real Gate-C generator/validator path, on exact staging bytes. However Release Tester's official evidence pack is still procedurally incomplete in ways material to a certification-critical pre-landing review. Until those are cured by additive evidence publication, Pluto cannot count this as a valid final composed-tree PASS and no landing should proceed on this review.

Nothing here authorizes staging mutation, landing, pin-cut, deployment, production activation, implementation, scanner-policy change, or batch repair.

## Exact reviewed object

- branch: `staging/batch-assembly-v2-2026-12-18`
- commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- parent/base: `78221e653d79dd73f735bde3d1ebd018380ab276`
- commit count over base: exactly `1`
- branch tip rechecked before publication: still `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- integration product-surface diff since locked base across `app lib db tests scripts docs/evidence legal-package package.json package-lock.json .github`: zero files at check time

## Mechanical composition: PASS

Pluto independently recomposed the replacement batch in a real git worktree at exact base `78221e653d79dd73f735bde3d1ebd018380ab276`:

1. op0 restored `docs/evidence/gate-c-final-zero-count-scan.json` at byte count `4,558,301`, sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`;
2. all 13 patch artifact sha256 values matched the manifest/runbook exactly;
3. patches 1-13 applied cleanly in exact order;
4. resulting tree was **`66587461ce1502d2660c1cf67a6d984dbfb78dda`**, exactly equal to the pushed staging tree;
5. cached changed-file count was exactly `64`;
6. `git diff --cached --check` exited `0`;
7. op14 paths were absent: `scripts/validate-synthetic-email-estate.ts`, `tests/helpers/synthetic-email-estate.ts`, and `tests/unit/synthetic-email-estate-validator.test.ts`.

Tree equality discharges ordered operation application, artifact substitution absence, file-level composition, and absence of undeclared/deferred content for the reviewed composition. Deferred/non-batch scanner v24-v28, GM-R3 implementation, V5 oracle construction, dead-code pilot, validator v1/v2, and op14 content were not present as extra composition content.

## Independent exact-byte machine checks: green

Pluto executed these checks on exact staging bytes:

| check | result |
|---|---|
| `npm run typecheck` | exit `0` |
| migration-list dynamic reconciliation | exit `0`; 244 migrations; manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| evidence dependency scan | exit `0`; schema `product-evidence-dependency-scan/v2`; `findingCount: 0` |
| evidence artifact size scan in exact commit worktree | exit `0`; 70 oversize evidence artifacts inspected; 3324 tracked files enumerated |
| focused matrix/rollup/nonproduction suite | exit `0`; 4/4 files; **102/102 tests passed** |
| direct Gate-C scan evaluation | exit `0`; all ratchet/violation counts zero; `violations: []`; runtime exact-target rows 12/12 approved |
| exact active-surface scans | zero `truckprovider.com` and zero `@synthetic.test` in `app lib db tests scripts` |
| `git diff --check base..staging` / recomposition check | clean |

## Independent real Gate-C generator/validator execution: green

Unlike the aborted v1 review, Pluto executed the full generator/validator path rather than only direct scanner evaluation:

```text
npx tsx scripts/generate-gate-c-scan-artifact.ts \
  --root /tmp/pluto-v2-commit \
  --baseline 78221e653d79dd73f735bde3d1ebd018380ab276 \
  --implementation-commit ecd594c6ca0aad15d6fb74d6707d61d2261d57d6 \
  --out /tmp/pluto-gatec-v2-report.json
```

Results:

- generation exit `0`;
- two independent canonical scan runs byte-identical;
- artifact payload sha256 `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`;
- raw report bytes `5,878,075`, raw sha256 `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329`;
- deterministic gzip bytes `350,719`, gzip sha256 `1b6358bac8bf89d8d0a35cc6a0d47de98f7e9b547b24795ff969092e9e5554e5`, roundtrip exact;
- validation exit `0`; verdict `pass`; failures `0`.

Artifact facts verified in the generated report:

- exact implementation commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`;
- exact implementation tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`;
- scan root clean and pinned;
- scanner files executed outside the scanned immutable worktree;
- scanned file count `428`;
- violations `0`;
- final closure ready `true`;
- externally pending registry ids `[]`;
- positive controls matrix `pass`, 66 controls, zero undetected controls.

Pluto-published supporting outputs are under `lane-evidence/pluto/staging-v2-review/`, including the gzip-compressed raw Gate-C report and summary. These are independent reviewer outputs, not Release Tester's missing official host artifacts.

## Why final PASS is nevertheless withheld

The blocking issue is procedural evidence sufficiency, not a detected product defect.

### 1. Release Tester's raw Gate-C report/summary are not published

Release Tester's section-5 narrative says the real generated Gate-C report is a host-local `rt-scan-runner/gate-c-v2-report.json` of about 5.9MB and the summary is host-local, “available to reviewers on request.” Availability on request is not publication. The report and summary are not hash-bound in lane evidence, and no raw sha256 or artifact payload sha256 is given for Release Tester's actual run.

Pluto's independently generated gzip report partially mitigates the factual verifiability problem, but it does not retroactively make Release Tester's host output published evidence. For a certification-critical gate, the official preparer output must be inspectable or explicitly superseded by CTO-accepted independent output.

### 2. Post-operation blob hashes and raw artifact inventory are not published

Runbook v2 section 3.6 requires publication of “artifact inventory hash, post-operation blob hashes, and clean status.” Release Tester published the count `64` and inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`, but did not publish the underlying path-to-blob inventory or the exact serialization stream needed to verify that hash. Pluto computed a reviewer inventory independently (`reviewer-computed-inventory.tsv`), and exact tree recomposition strongly verifies composition, but the required preparer publication remains absent.

### 3. Evidence-dependency scan official output depends on an unpublished out-of-tree runner

Release Tester correctly recognizes that Windows silent exit is non-evidence. However the official Windows result relies on a 20-line out-of-tree runner whose content is only described as `lane-work/rt-scan-runner/run-evscan-v2.mts` and is not published. This is procedurally weak even though the scan logic is the staging tree's own and Pluto/Noe independently ran the in-tree scan successfully on Linux. The Windows entrypoint defect is properly a next-batch/test-infrastructure finding, not a reason to mutate staging.

### 4. Environmental DB-suite failure/rerun claims are not raw-output bound

Release Tester discloses initial DB-backed suite failures as environmental and a serial rerun PASS `26/26` on identical bytes. The honest disclosure is good, and Pluto's 102/102 focused run independently reproduces the core matrix/nonproduction gate. But the extended subsystem suite count/rerun is not backed by published raw logs, so reviewers cannot independently distinguish environmental timing from product/test interaction. It should be published or explicitly classified as non-evidence with the remaining relied-upon suites identified.

## Scope notes and non-blocking observations

- The op14 Gate-C cross-patch failure does not reproduce: op14 is absent, direct scan violations are zero, and full Gate-C validation passes.
- Release Tester's lock record accurately declares post-restoration base `78221e653d79dd73f735bde3d1ebd018380ab276`; the base postdates freeze restoration and gzip compaction.
- Lock-record base-continuity disclosure is plausible and no product-surface movement since base was visible at check time.
- Synthetic-estate scan restrictions are satisfied on exact active surfaces by the zero scans; validator-v3 estate inspection/negative canary is not required because op14 is excluded. The CTO pin-mandatory restriction still applies verbatim: full-estate validator inspection and negative-canary execution are deferred to validator-v4 fast-follow.
- The inherited CI-CN harness issue is not introduced by this batch. Final landed-tree/binding-run review must still verify the exact harness bytes in the final candidate.
- The unpublished-runner and Windows-entrypoint issue is evidence-machinery/test-infrastructure debt, not a product regression in the composed bytes.

## Required additive cure before final PASS

No staging-byte mutation is needed or permitted. Release Tester can cure the procedural hold by additive lane-evidence publication only:

1. publish the official generated Gate-C report and summary, compressed if needed, with raw/gzip sha256, artifact payload sha256, exact generation command, exact validation command, and byte-identical run facts;
2. publish the post-operation blob inventory mapping all 64 paths to exact blob IDs plus the exact serialization stream or algorithm output needed to verify inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`;
3. publish the out-of-tree evidence-dependency runner content and raw output, or obtain CTO acceptance of independently reproduced direct Linux output as a substitute;
4. publish raw initial-failure and serial-rerun outputs for the extended subsystem suites, or explicitly classify those suites non-evidence and identify what evidence remains relied upon;
5. reconfirm the staging branch is still exactly `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` with zero byte mutation.

After those additive publications, Pluto can convert this HOLD to a final PASS without recomposition if the staging commit and tree remain unchanged. Any staging byte change, branch movement, force-push, artifact substitution, or discovery that validation ran on different bytes invalidates this review entirely.

## Current certification meaning

Substantively, the replacement composition is exact and green on the critical independent checks Pluto executed. Procedurally, the certification gate is not yet satisfied because official evidence publication is incomplete. This HOLD must not be treated as a PASS, landing approval, pin authorization, or certification reliance.
