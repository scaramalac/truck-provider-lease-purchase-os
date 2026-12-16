# Pluto adversarial review — v2 RC CI harness and RC-G24 validation surface

**Author:** pluto | **Date:** 2026-12-16 | **Observed integration commit:** `86e0e33d7677528ef8fa19c87550824c69152ef1`
**Scope:** committed v2 RC CI-gate harness, RC-G24 validation evidence surface, exact freeze-run prerequisites, and waiver boundary.
**Method:** static review plus two read-only/non-database checks: the pure Vitest evaluator file and one GitHub-API-only collection run against historical green heavy commit `869f7f01c0d02c2b18ceb647462b406a3686b4ad`. No mutating UAT/RC probe was executed and no database was touched.

## Executive verdict

**The v2 RC validation surface is not RC-reliable as committed.** It contains real improvements over the original Release Tester findings — exact-head paginated lookup, per-attempt metadata, hash-bound changes-job logs, fail-closed malformed provenance, and explicit rejection of retracted manual reruns — but it still has a release-blocking operational defect and a stale semantic model of the evidence-only fast path. A live read-only collection against the already-green heavy run `49758395066` failed closed at `CIG-000` because the collector cannot parse the actual `run_heavy=True` capitalization emitted by `scripts/ci-heavy-gate.py`.

RC-G24 is independently not RC-authoritative: all 52 original UAT records pin rehearsal commit `7a63e227c73d7fdb564b1a3c5519b0060369cd5b`, while the single superseding G12 rerun pins `037276a606cf0456f6d892f8ae90e68d8e4ecb4c`; therefore no exact commit has a complete 52/52 record set. The RC-G24 validator implementation is not committed, no verdict rollup exists, and the Atlas harness remains non-reproducible from canon for the reasons in `lane-evidence/pluto/uat-harness-rc-reproducibility-review-2026-12-16.md`.

This is consistent with Devin Coach's independent authority analysis in `lane-evidence/devin-coach/fleet-analysis-3.md`; this report adds the live v2-collector failure and the exact operational correction sequence.

## 1. In-tree artifact inventory

### 1.1 CI heavy-gate production machinery

| Artifact | Role | Committed? | Repeatability / authority assessment |
|---|---|---:|---|
| `.github/workflows/ci.yml` | per-SHA concurrency, `changes` gate, conditional `validate` job | yes | committed and executable in GitHub Actions; validate job uses a fresh PostgreSQL service |
| `scripts/ci-heavy-gate.py` | canonical heavy/light classifier | yes | committed and exercised in every push run; currently prints Python-capitalized `True`/`False` to logs |
| `scripts/ci-concurrency-scan.ts` plus `tests/unit/ci-concurrency-*.test.ts` | regression ratchet for per-SHA grouping/no push cancellation | yes | committed, non-vacuous positive controls, and included in heavy validation |
| `docs/phase12-rc-validation-plan.md` | normative RC validation and RC-G24 contract | yes | authoritative policy surface, but workflow-dispatch SHA mechanics are under-specified |

### 1.2 v2 RC CI-gate evaluator/collector

| Artifact | Role | Committed? | Repeatability / authority assessment |
|---|---|---:|---|
| `lib/phase12-ci-gate-evidence.ts` | pure v2 evaluator and log extraction | yes | deterministic and unit-testable, but extraction is incompatible with real gate output capitalization |
| `scripts/validate-phase12-ci-gate-evidence.ts` | GitHub/git evidence collector and CLI | yes | executable locally or in CI-after-the-fact with a token and full clone; not currently wired into CI |
| `tests/unit/phase12-ci-gate-evidence.test.ts` | 20-test regression suite | yes | non-vacuous against many input classes, but uses lowercase synthetic log fixtures unlike production output |
| `lane-evidence/release-tester/adversarial-probes.json` | original 18-probe fixture | yes | useful regression fixture, but reuse of Release Tester's expected verdicts is not independent re-probe evidence |
| `lane-evidence/release-tester/rc-harness-verification.md` | original FAIL review | yes | historical defect baseline, not v2 pass evidence |
| `package.json` script `validate:phase12-ci-evidence` | operator entry point | yes | exists, but no CI workflow or release-candidate audit integration consumes it |

The package entry point is not wired into `.github/workflows/ci.yml`, and `scripts/release-candidate-audit.ts` does not consume the v2 CI-gate artifact. That separation is partly inherent — final gate evidence can only be collected after the run — but it means the v2 harness is not yet an integrated release evidence spine.

### 1.3 RC-G24/UAT validation surface

| Artifact | Role | Committed? | Repeatability / authority assessment |
|---|---|---:|---|
| `docs/phase11-execution-gate-uat-scripts.md` | UAT evidence-format contract | yes | authoritative input contract |
| `lane-evidence/atlas/uat-execution/uat-*-evidence.md` | 52 original UAT records | yes | all pin rehearsal `7a63e227...`, not a future RC freeze commit |
| `lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md` | superseding G12 positive-path rerun | yes | pins `037276a6...`, uses a long-lived reconciled database, and lacks committed raw result JSON/full hashes |
| `lane-evidence/atlas/uat-execution/INDEX.md` | evidence index | yes | index only; not the required verdict rollup |
| `lane-evidence/atlas/uat-execution/harness/` | Atlas execution harness | yes | forensic source material, not canon-reproducible per Pluto's prior review |
| `lane-evidence/release-tester/rc-g24-uat-format-validation.{md,json}` and validator output/hash files | point-in-time RC-G24 validation result | yes | stale 4/52 validation; implementation that generated it is absent |
| `lane-evidence/atlas/rc-g24-c3-adjudication-evidence.md` | design/adjudication analysis | yes | useful doctrine, not execution evidence |
| `scripts/release-candidate-audit.ts` | integrated automated RC audit | yes | validates exact checkout and migration/artifact hashes, but does not validate manual RC-G24 evidence or v2 forcing evidence |

## 2. Empirical repeatability results

1. The pure evaluator regression file executed successfully: `npx vitest run tests/unit/phase12-ci-gate-evidence.test.ts --reporter=dot` passed **20/20** tests. This proves the committed pure test file is executable without a database.
2. Heavy CI already validated the current v2 harness file contents: run `49758395066` at `869f7f01c0d02c2b18ceb647462b406a3686b4ad` completed successfully with `validate` success, and no v2 evaluator/collector/test/heavy-gate/workflow file changed between `869f7f0` and the observed input commit.
3. A read-only live collection command against that same green commit nevertheless failed:
   `GITHUB_TOKEN=<redacted> npx tsx scripts/validate-phase12-ci-gate-evidence.ts --sha 869f7f01c0d02c2b18ceb647462b406a3686b4ad --repo scaramalac/truck-provider-lease-purchase-os --chain-depth 25`
   exited 1 with `FAIL CIG-000` for incomplete chain evidence and missing changes-gate workflow-log provenance.
4. In that real collection artifact, run `49758395066` had `validateJobExecuted=true`, `validateJobConclusion=success`, but `changesGateRunHeavy=null`, `changesGateEvidence.source=unavailable`, `matchedLineCount=0`, and log SHA-256 `1ccdd3ffb71084d533265a87a6a1261c51988c8d1ff8567e0a1e86b0a9443a9a`.
5. The corresponding real job log contains `run_heavy=True: non-documentation changes since baseline 84312d84: scripts/gate-c-evidence-registry.ts (+0 more)`. The lowercase-only extractor cannot match that line.

## 3. Release-blocking findings

### V2-RC-01 — critical: real gate output capitalization defeats the v2 log extractor

`scripts/ci-heavy-gate.py:159-165` prints `run_heavy={heavy}` using Python boolean formatting, producing `run_heavy=True` or `run_heavy=False`, while writing lowercase `true`/`false` only to `GITHUB_OUTPUT`. The v2 extractor at `lib/phase12-ci-gate-evidence.ts:146-160` matches only lowercase `run_heavy=(true|false)`. The unit positive controls at `tests/unit/phase12-ci-gate-evidence.test.ts:220-224` use lowercase synthetic fixtures, so they pass while production logs fail extraction.

Consequence: for a real push run, `changesGateRunHeavy` becomes null and `changesGateEvidence.source` becomes `unavailable`; schema validation then fails closed at `CIG-000`. Fail-closed behavior is correct, but the harness cannot produce a passing artifact for the primary commit-selection mechanism. This is not a hypothetical static mismatch; it occurred on live read-only collection for green run `49758395066`.

### V2-RC-02 — critical: chain semantics are stale relative to the evidence-only fast path

`lib/phase12-ci-gate-evidence.ts:260-270` treats every green skipped push as valid only when its cumulative diff to the next older green baseline is documentation-only. That matches the pre-fast-path doctrine, not the current canonical gate. `scripts/ci-heavy-gate.py:68-91` now skips a push when the push's own diff is entirely evidence/docs outside machine-read carve-outs, before cumulative baseline reasoning, because every product-code commit is independently heavy-validated under per-SHA concurrency.

The live chain demonstrates the false mismatch: `d60ef76` changed only `lane-evidence/noe/security-relay-2026-12-16.md`, yet its cumulative reconstructed diff included `.github/workflows/ci.yml` and migration `0230` because older unvalidated changes still separated it from the prior baseline. Under current doctrine that skip is valid; under the v2 evaluator it is a chain misclassification. The collector/evaluator therefore cannot correctly distinguish legitimate evidence-only skips from true coverage loss.

### V2-RC-03 — major: coverage-chain completeness is bounded but not well-defined

`scripts/validate-phase12-ci-gate-evidence.ts:174-223` truncates first-parent ancestry to `chainDepth + 1` commits, default 25. In the live probe the last in-walk green skip had no older green baseline inside the truncated walk, so `chainEvidenceComplete=false`. That fail-closed behavior is safer than passing, but the artifact does not state whether the inspected window was sufficient, what termination condition was expected, or whether deeper history would resolve it. Conversely, if no green push runs exist in the bounded walk, an empty chain can still be represented as complete unless an API/error path sets completeness false.

This makes the probe sensitive to fleet commit velocity and depth selection rather than a declared coverage invariant.

### V2-RC-04 — major: artifact does not pin the harness/evaluator implementation or collection environment

The generated `.release-evidence/phase12-ci-gate-evidence.json` schema records input commit, run evidence, chain evidence, and verdict, but not the collector/evaluator commit, local checkout SHA, dirty-tree state, branch/ref, workflow definition SHA, or workflow dispatch ref. A modified collector can therefore produce a same-shaped artifact without self-provenance. That falls short of the exact-commit/evidence-family binding posture required for RC reliance.

### V2-RC-05 — major: workflow-dispatch forcing is operationally under-specified

The plan allows manual `workflow_dispatch`, but GitHub's dispatch API takes a branch or tag ref, not an arbitrary commit SHA ([GitHub Actions workflow-dispatch API](https://docs.github.com/en/rest/actions/workflows?apiVersion=2022-11-28#create-a-workflow-dispatch-event)). A dispatch on a mutable branch can race branch advancement and produce a different `GITHUB_SHA`/`headSha`; the evaluator would then correctly reject exact-commit provenance, but the operator has no reliable path to force an older RC SHA unless an immutable tag at that SHA is created and used, or the branch is frozen and the resulting run head SHA is verified. The v2 artifact also does not record the dispatch ref or workflow definition identity.

Empty-commit forcing is therefore the safest operational default unless the CTO explicitly adopts an immutable-tag procedure.

### V2-RC-06 — major: the regression suite is non-vacuous but not yet independent binding re-probe evidence

The 20/20 suite is useful and covers exact SHA binding, skipped validate jobs, retracted reruns, malformed attempts, log conflicts, and chain failures. However, the release-blocking capitalization mismatch shows that its positive fixture is not production-faithful. The test that reuses `lane-evidence/release-tester/adversarial-probes.json` modernizes missing provenance and compares against the same lane's expected verdicts; it is regression evidence, not the independent adversarial re-probe required by Security.

### V2-RC-07 — major: RC-G24 validator output is not reproducible machine state

No committed script implements the validator that generated `lane-evidence/release-tester/rc-g24-uat-format-validation.json`; only outputs exist. That report is also stale: it evaluated only 4/52 records and concluded 0 conforming. `lane-evidence/release-tester/rc-g24-validator-output.txt` ends with exit code 0 despite an embedded FAIL verdict, with no explicit report-versus-enforce mode. Devin Coach independently reached the same conclusion in `lane-evidence/devin-coach/fleet-analysis-3.md`.

A one-off audit output cannot serve as the repeatable machine validation surface required at freeze.

### V2-RC-08 — release-blocking for RC-G24: no exact commit has all 52 valid records

Current canon contains 52 original records pinned to `7a63e227c73d7fdb564b1a3c5519b0060369cd5b` and one superseding G12 rerun pinned to `037276a606cf0456f6d892f8ae90e68d8e4ecb4c`. Thus no single exact commit carries all 52 execution records. Since the RC freeze will occur later than both pins, the existing batch is rehearsal/development evidence only.

Additional authority gaps remain: G03 is partial, 51 original records use lowercase/prose pass rather than protocol literals, no explicit operator-role field is machine-readable, no verdict rollup exists, and the index does not carry the required non-authorization wording.

### V2-RC-09 — major: G12 rerun is positive development evidence, not RC-authoritative evidence

The G12 rerun is valuable: all 12 report/format combinations returned positive downloads and byte-length binding was exact. It is not RC-authoritative because it used long-lived `lease_purchase_os_atlas` after manual migration-drift reconciliation rather than a fresh migration+seed database; the exact output JSON remains uncommitted scratch state; the evidence markdown does not preserve full controlled-probe hashes; no negative guard-rejection probe was executed; and its hash comparison uses latest audit rows vulnerable to same-action ordering/racing for nondeterministic XLSX/PDF generation.

Atlas's own migration-drift note correctly says long-lived-database reconciliation is inferior to fresh provisioning for RC-sensitive verification.

### V2-RC-10 — major: Atlas harness remains a blocker to exact-commit UAT re-execution

Cross-reference `lane-evidence/pluto/uat-harness-rc-reproducibility-review-2026-12-16.md`: the harness depends on missing scratch secrets/TOTP helper state, hardcoded Windows/Atlas paths, generated database object IDs, fixed environment metadata, and documentary-only disposable-database boundaries. It is not executable from canon at the freeze commit. The improved G12 rerun driver fixes some byte/hash capture gaps but not the host/scratch/database/provisioning defects.

## 4. Hidden dependence assessment

| Surface | Long-lived synthetic DB? | Host-local files? | Credentials? | Stale Atlas outputs? | CI/fresh-disposable executable? |
|---|---|---|---|---|---|
| v2 pure evaluator tests | no | no | no | only as explicit fixture input | yes |
| v2 collector CLI | no | requires full local git clone | requires GitHub token with actions read | no | yes after-the-fact, but not currently wired into CI |
| integrated heavy `validate` job | fresh ephemeral PostgreSQL service in CI | no beyond CI checkout | CI-managed credentials only | no | yes |
| RC-G24 original evidence | yes, frozen rehearsal database | Atlas host execution context | harness passwords/TOTP inputs | inherently pinned to old rehearsal commit | no for future freeze without re-execution |
| G12 rerun | yes, long-lived reconciled `lease_purchase_os_atlas` | missing scratch result JSON and Atlas-host dependencies | harness password/TOTP inputs | depends on rerun output not committed raw | no as RC-authoritative canon procedure |
| RC-G24 format validator | no | implementation absent, so operator script unknown | unknown | stale 4/52 inputs | no reproducible committed command exists |

## 5. Minimum exact freeze-run sequence for RC reliance

The sequence below is the minimum evidence sequence after the harness defects above are remediated. At present it cannot honestly produce RC reliance because V2-RC-01/02/07/08/10 remain open.

### 5.1 Freeze exact commit and provenance

```bash
git fetch origin devin/phase11-ancillary-election-consent
git checkout <RC_SHA>
test "$(git rev-parse HEAD)" = "<RC_SHA>"
test "$(git rev-parse --is-shallow-repository)" = "false"
test -z "$(git status --porcelain)"
```

Record the exact SHA, branch/ref, tree-clean status, harness commit, evaluator file hashes, and collector file hash in the re-probe artifact.

### 5.2 Non-vacuous harness self-test

```bash
npm ci
npx vitest run tests/unit/phase12-ci-gate-evidence.test.ts --reporter=dot
npm run scan:ci-concurrency --silent
```

Required positive controls before reliance must include production-faithful `run_heavy=True`/`run_heavy=False` extraction, lowercase output binding where applicable, conflicting-output failure, missing-log failure, exact-head foreign-SHA failure, skipped-validate failure, retracted-rerun failure, empty/unknown chain failure, and a real-log fixture or captured hash-bound redaction-free line proving the production shape.

### 5.3 Produce heavy validation on the exact RC commit

Preferred order:

1. **Commit selection:** choose as RC a commit whose own push diff forces heavy validation.
2. **Empty-commit forcing:** if the desired tree is already at tip, create and push a tree-identical empty commit and use that new exact commit as the RC commit.
3. **Workflow dispatch:** only if the CTO adopts a race-free exact-ref procedure, preferably an immutable tag pointing at `<RC_SHA>`; record the ref and verify the resulting run `head_sha` and workflow definition identity. Do not treat a mutable branch dispatch as exact-commit evidence without that verification.

Minimum observation commands once the run exists:

```bash
gh run list --workflow ci --commit <RC_SHA> --json databaseId,event,status,conclusion,headSha,runAttempt
gh run view <RUN_ID> --json databaseId,event,status,conclusion,headSha,runAttempt,jobs
```

Require `event` in `push|workflow_dispatch`, `headSha=<RC_SHA>`, `status=completed`, `conclusion=success`, and `validate` completed with `success` in the same run attempt.

### 5.4 Collect and independently evaluate v2 CI-gate evidence

```bash
GITHUB_TOKEN=<token> npm run validate:phase12-ci-evidence -- \
  --sha <RC_SHA> \
  --repo scaramalac/truck-provider-lease-purchase-os \
  --chain-depth <explicitly justified depth>
```

The artifact must pass with:

- `schema` equal to `phase12-ci-gate-evidence/v2` or successor explicitly adopted by CTO;
- `rcCommitSha=<RC_SHA>`;
- verdict `pass` and no `fail` checks;
- nonempty qualifying run IDs;
- mechanism exactly one of commit selection, empty-commit forcing, or workflow dispatch;
- all run evidence exact-head pinned;
- changes-gate evidence sourced from workflow logs with positive match count and 64-hex log SHA;
- `chainEvidenceComplete=true`;
- chain semantics updated to model own-diff evidence-only skips and machine-read carve-outs exactly;
- harness/collector/evaluator commit and clean-checkout provenance recorded.

The current collector cannot satisfy these requirements because V2-RC-01/02/04 remain open.

### 5.5 Execute RC-G24 at the same exact commit

Use a fresh disposable database provisioned only by canonical migrations and seed at `<RC_SHA>`; do not reconcile or reuse a long-lived synthetic database. Before execution, the Atlas harness must be made canon-runnable or superseded by a committed harness with host-independent configuration, no secret-shaped canon literals, fresh subject provisioning, disposable-database canary enforcement, and exact artifact capture.

Required end state:

- all 52 scripts UAT-G00..G14 and EG-01..EG-37 executed against `<RC_SHA>`;
- each record uses protocol-conformant uppercase disposition, explicit operator role, start/end timestamps, object IDs, exact artifact filenames where applicable, negative evidence where required, and exact commit pin;
- no partial pass is counted as complete;
- raw result artifacts needed for hash/byte verification are committed or otherwise hash-bound in the evidence package;
- a machine-generated verdict rollup exists and includes machine-derived counts, input inventory hash, validator implementation version/hash, report/enforce mode, dispositions/waivers, and the exact synthetic-only/non-authorization wording;
- CI artifact commit pins, migration manifest hashes, v2 CI-gate artifact pins, and all UAT record pins are the same `<RC_SHA>`.

### 5.6 Independent final review

The final reviewer must verify the exact checklist in `docs/phase12-rc-validation-plan.md` section 10 and additionally verify that the v2 CI-gate pass was produced by the remediated harness version, not a stale schema/artifact. Any warning must be dispositioned exactly as fixed/rerun, externally blocked, synthetic-beta-only accepted, or release-blocked.

## 6. Waiver boundary under Security's binding order

Security's binding condition is explicit: the v2 schema must be adversarially re-probed before RC signoff reliance. CTO may reassign the executor — and `lane-evidence/cto/rt-reprobe-failover-directive-2026-12-16.md` has already failed the work over to Viktor primary plus Angel corroboration because the Release Tester lane is dead — but CTO may not waive the re-probe while relying on the v2 harness for RC signoff. The only consistent alternative is not to rely on the v2 harness and therefore not claim the corresponding RC validation control.

For RC-G24, the plan permits named-authority waiver of **individual script failures** only with scope, rationale, and expiry. It does not permit waiver of missing records, wrong-commit evidence, absent rollup, malformed/nonconforming evidence format, unexecuted negative probes, or the exact-commit pinning requirement. A carry-forward waiver for Atlas's strong `037276a` G12 development evidence could be adjudicated only as a narrowly scoped individual-script risk decision; it cannot retroactively make that evidence exact-commit RC evidence, and it cannot waive the fresh-database requirement without an explicit CTO/Security amendment.

No portion of the current blocking v2 defects V2-RC-01/02 can be waived for RC reliance: the first prevents production-real evidence collection, and the second misclassifies the operative coverage invariant. Remediation and independent re-probe are required.

## 7. Required closure order

1. Repair the v2 collector/evaluator for production-real log extraction, own-diff fast-path semantics, chain termination/completeness, and artifact self-provenance.
2. Add production-shaped positive controls and rerun the pure suite in heavy CI.
3. Execute the independent adversarial re-probe assigned to Viktor with Angel corroboration; close RT-CIG-01..07 item by item with fresh evidence.
4. Commit or clean-room the RC-G24 validator implementation, add enforce/report semantics, validate the existing rehearsal batch as rehearsal, and produce a machine-derived rollup format.
5. Repair or replace the Atlas UAT harness so freeze execution is canon-runnable on a fresh disposable database.
6. At freeze, execute the exact sequence in section 5 and only then treat the RC dry-run scorecard as authoritative.

**Bottom line:** the v2 harness is close enough structurally that remediation is bounded, but as committed it is not merely unproven — live collection demonstrates a real fail-closed incompatibility with production logs. RC-G24 is likewise high-quality rehearsal evidence, not RC evidence. No RC reliance or broad waiver is currently consistent with Security's binding order.
