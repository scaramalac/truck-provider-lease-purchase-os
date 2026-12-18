# [ARIEL] TRIGGER 1-6 pre-staged verification checklist — 2026-12-17

**Status: ARMED AS CHECKLIST; no trigger has fired in this lane and no checklist item is marked PASS by implication.** This is a derived operator aid, not canon. Revised 2026-12-18 at canon `8b0738fcc85ba73768ae5b7e2a37f0350c2dcd2b`; OBS-1 is now adjudicated, but assembly remains held pending exact CTO assembly-window wording/base/scope. Authoritative/current sources:

| Source | git-blob-content sha256 |
|---|---|
| `lane-evidence/angel/batch-landing-verification-protocol-2026-12-17.md` | `1c31e2df352c2676998f2ed116c81c7d5ac91c39b701ab383a3b4d855271de32` |
| `lane-evidence/viktor/BINDING-PROTOCOL-ADOPTION.md` | `3a062e1b650f46b1058d7bb8dd18d011f8176d49092beb35f7c014e0d9c99adc` |
| `lane-evidence/atlas/uat-execution/harness/README.md` | `11ee49746182f4aaf1685ececc958dc9d8a05f692ba6c215dfe17e23adc9b456` |
| `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md` | `4300956f41105383479c27061a07da6cd8008db7373d33b8b44540f56afe4484` |
| `lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md` | `9df8037541a4e6faddca4b5b1fee6cb19f0cff21f1268f170b4e6724ca845ea1` |
| `lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json` | `49e04f7a3f0ab9706a3a056f269aca87b6fe3ea0f37a0691d44427dc49be3a1d` |
| `lane-evidence/pluto/staging-artifact-inventory-schema-specification-2026-12-18.md` | `f48191af4aa065fb053dbc9edce965ddb9909668e8d8d7ec945c1298eee2c415` |
| `lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md` | `3176f8540b118475890c1d41c325fa52ddb7e7f844142bfca904e76a92280a4d` |
| `lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md` | `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0` |
| `lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md` | `62dae5ee756f76d4bede24ea122762a3cc7a23e4fddec7775ed8f49e9e9843e8` |
| `lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md` | `733c7ff9f5bb4ce5666dd3d913a0b44f74e01e6712c9c3603d775edff0c4dd2d` |

Standing rules inherited from canon: use git blob bytes for hash comparisons; never trust a green-checkmark without job-level execution evidence; silent non-execution is failure/inconclusive, never pass; rehearsal/provenance artifacts never substitute into the binding chain; a missing capability is recorded as unexecuted.

## 0. Pre-trigger operator inputs

Expected variables/placeholders:

- `INTEGRATION=origin/devin/phase11-ancillary-election-consent`
- `STAGING=<coordinator-named batch staging ref>`
- `BATCH=<single batch landing commit>`
- `PIN=<eventual full 40-hex pin>`
- `RUN_ID=<single binding execution UUID>`
- `UAT_HOST_OUTPUT_ROOT=C:/Users/scara/lane-work/ariel-uat-output`
- `UAT_HOST_STORAGE_ROOT=C:/Users/scara/lane-work/ariel-uat-storage`
- `UAT_PSQL_BIN=C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe`

Preloaded mechanical facts: Node/npm present; PostgreSQL 16.16 client/server access present; GitHub API auth works through git credential+curl; runs/jobs endpoint schema positive-controlled at probe commit `ac890b14` (read-only evidence only); Playwright Chromium cache exists; Docker/gh/jq absent. Host CPU was sampled at 100%, so heavy local execution requires explicit coordinator routing/quiet window.

## TRIGGER 1 — batch staging branch formation

| ID | Check | Mechanical command / evidence required | Status |
|---|---|---|---|
| T1.0 | Scanner-decoupling assurance precondition (management-directive amendment) | if scanner is decoupled, require published hash-bound Pluto primary + Viktor independent assurance before assembly: affected security/financial claims determined, compensating assurance evaluated, restricted/deferred claims explicitly named for pin record, fast-follow non-regression path assessed. Absence = assembly blocker. Scanner assurance itself is present/cleared. OBS-1 is now adjudicated by CTO `0e6606a1` as template configuration plus mandatory outbound-recipient guardrail and production-activation-blocking substitution fast-follow. Assembly remains held only for exact CTO assembly-window wording/base/scope; do not treat preparation or heartbeat text as authorization | evidence-present; assembly-window pending |
| T1.1 | Identify exact staging commit/tree | `git fetch origin`; `git rev-parse "$STAGING" "$STAGING^{tree}"`; record both | armed |
| T1.2 | Diff composition vs frozen manifest | `git diff --name-status "$INTEGRATION...$STAGING"` and `git diff --stat "$INTEGRATION...$STAGING"`; itemize every file against final manifest/runbook v2 + operation manifest + inventory schema, nothing extra/dropped silently. Current ratified input implies op0 byte restore plus ops1-14 unless superseded by explicit final scope | armed |
| T1.3 | Verify every patch artifact hash as blob bytes | for in-git artifacts: `git show <ref>:<artifact-path> | sha256sum`; compare exact final manifest sha256; never use Windows working-copy bytes. Require op14 validator-v3 presence/absence to match the final CTO scope exactly; current ruling includes sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` | armed |
| T1.4 | Patch-application byte verification | scratch-reapply patch artifacts to exact base or audit assembler transcript hash-by-hash; store transcript/log sha256 | armed |
| T1.5 | Gate-C byte restore | `git show "$STAGING":docs/evidence/gate-c-final-zero-count-scan.json | sha256sum` MUST equal `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`; byte count `4,558,301`; blob id `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`; no regeneration/CRLF mutation | armed |
| T1.6 | Grandfathered artifact mutation scan | `git diff --name-only "$INTEGRATION..$STAGING" -- docs/evidence/`; expected only the byte-restored artifact | armed |
| T1.7 | Freeze-scope lexical review of staging diff | enumerate `app/ lib/ db/ tests/ scripts/ docs/evidence/` paths and classify against manifest; docs certification-assertion heuristic applied if docs appear | armed |

Required output shape: table mapping each manifest row → patch blob sha256 → applied-path set → PASS/FAIL/UNEXECUTED, plus command transcript hashes.

## TRIGGER 2 — pre-landing reviews

| ID | Check | Mechanical command / evidence required | Status |
|---|---|---|---|
| T2.1 | Two independent PASS verdicts exist for the assembled exact tree | search lane-evidence for verdicts; extract reviewed commit/tree hash from each; require equality with `git rev-parse "$STAGING^{tree}"` | armed |
| T2.2 | Reviews are not patch-only or stale-byte reviews | if review timestamp/hash predates assembly mutation, mark VOID for current bytes | armed |
| T2.3 | Reviewer independence | compare reviewer lane identities against implementer lanes for each included item; no implementer self-certification | armed |
| T2.4 | Claim-before-execute compliance | `grep -RIn "<assignment-or-item>" lane-evidence/*/heartbeats.md lane-evidence/*/heartbeat*`; confirm claims precede review evidence and unexpired claims were respected | armed |
| T2.5 | Dual-PASS exception discipline | distinguish batch-required pair review from ordinary dedup; do not treat second dual-PASS as process waste | armed |

Required output: reviewer matrix (item, implementer lane, reviewer 1, reviewer 2, reviewed tree hash, claim timestamp, verdict evidence commit).

## TRIGGER 3 — batch landing on integration

| ID | Check | Mechanical command / evidence required | Status |
|---|---|---|---|
| T3.1 | Single-commit landing or explicit CTO-ruled otherwise | `git log --format='%H %P %s' -1 "$BATCH"`; count parents/subject; record exact commit | armed |
| T3.2 | Landed bytes equality | `git diff --exit-code "$STAGING..$BATCH"` for batch content; `git rev-parse "$STAGING^{tree}" "$BATCH^{tree}"`; equality or adjudicated explanation | armed |
| T3.3 | No drift after reviewed bytes | reviewed tree hash from T2 must equal landed tree hash; any drift is certification-boundary violation | armed |
| T3.4 | Freeze lift scope exact | `git diff --name-only "$BATCH^..$BATCH"`; compare final manifest scope; zero extra files | armed |
| T3.5 | Integration head identity | `git rev-parse origin/devin/phase11-ancillary-election-consent`; confirm branch tip is batch commit or evidence-only descendant | armed |

## TRIGGER 4 — exact-commit heavy validation

GitHub CLI is absent; pre-staged API path is curl plus `git credential fill`, with token held only in shell memory. Node is used instead of jq.

| ID | Check | Mechanical command / evidence required | Status |
|---|---|---|---|
| T4.1 | CI run exists at exact landing commit | `GET /repos/scaramalac/truck-provider-lease-purchase-os/actions/runs?head_sha=$BATCH`; record run id, run attempt, workflow, head_sha | armed |
| T4.2 | `validate` job EXECUTED, not skipped | `GET /actions/runs/$RUN_ID/jobs?per_page=100`; require validate job presence, `status=completed`, non-skipped conclusion, steps present | armed |
| T4.3 | Three-way SHA equality (viktor addition) | heavy run `head_sha == BATCH == eventual PIN`; later verify no product-surface commit intervenes | armed |
| T4.4 | Scanner execution witness | download inspect logs/artifacts; require non-empty scanner output with files-scanned/findings counts; silent success impossible. Viktor `8a61bbe2` adds Windows entrypoint-vacuity OBS: Windows-local scanner CLI silence/green is non-evidence; use Ubuntu CI witness | armed |
| T4.5 | Escrow catch-binding suite executed in CI | inspect job step names/logs for both catch-binding sites; absence = unexecuted/fail-closed, never assumed pass | armed |
| T4.6 | Interference exclusion | require witnesses for shared-instance execution or isolated ephemeral CI evidence; no hand-wave | armed |
| T4.7 | Product-surface drift check | `git diff --name-only "$BATCH..$PIN" -- app lib db tests scripts docs/evidence` must be empty at pin time unless explicitly adjudicated | armed |

Representative API probe shape (token never persisted):

```bash
TOKEN=$(printf 'protocol=https\nhost=github.com\n\n' | git credential fill | sed -n 's/^password=//p')
curl -sS -H "Authorization: Bearer $TOKEN" -H 'Accept: application/vnd.github+json' \
  "https://api.github.com/repos/scaramalac/truck-provider-lease-purchase-os/actions/runs?head_sha=$BATCH" \
  -o scratch/actions-runs.json
node -e 'const j=require("./scratch/actions-runs.json"); console.log(j.workflow_runs?.map(r=>[r.id,r.name,r.head_sha,r.status,r.conclusion]))'
unset TOKEN
```

Required output: run/job matrix with exact URLs, run ids, step conclusions, evidence artifact hashes, and explicit UNEXECUTED rows for anything not inspectable.

## TRIGGER 5 — pin cut

| ID | Check | Mechanical command / evidence required | Status |
|---|---|---|---|
| T5.1 | Pin is exact full 40-hex SHA | `echo "$PIN" | grep -E '^[0-9a-f]{40}$'`; record commit/tree | armed |
| T5.2 | Required ancestry | `git merge-base --is-ancestor "$BATCH" "$PIN"`; likewise any coordinator-named required repair/consolidation commit | armed |
| T5.3 | Heavy equality | pin equals exact heavy-validated batch landing per T4.3, or explicit CTO adjudication exists | armed |
| T5.4 | No non-evidence drift | `git diff --name-only "$BATCH..$PIN" -- app lib db tests scripts docs/evidence`; empty unless pin is exactly product commit or CTO-ruled otherwise | armed |
| T5.5 | Zero open undisposed freeze violations | review anomaly-watcher/CTO/pat canon at pin; any unresolved product-surface landing after freeze = blocker | armed |
| T5.6 | Migration count/head | `git ls-tree -r --name-only "$PIN" db/migrations | grep '\.sql$' | wc -l`; compare migration manifest/head and transcript later at provisioning | armed |
| T5.7 | LF canonicality | migration SQL blob bytes must be canonical LF; certification surfaces fail closed on lone-CR/mixed endings per CTO migration-LF doctrine | armed |
| T5.8 | Pin-record claim restrictions | independently corroborate assurance-analysis completeness and verify every restricted/deferred certification claim is honestly named in the pin record; unresolved scanner/security capability must never be represented as fully certified. Mandatory scanner/GM-R3/V5-oracle restriction basis exists in Noe draft v3 + CTO rulings, but v3 predates later GM-R3/validator/synthetic dispositions. Verify final pin against then-current CTO rulings and any pin-time v4/final integration pass, not v3 text alone. Pin must include OBS-1 restriction substance: legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe. Actual pin record still required | armed; pin pending |

## TRIGGER 6 — binding run artifacts

| ID | Check | Mechanical command / evidence required | Status |
|---|---|---|---|
| T6.1 | Fresh provisioning at pin | journal machine witnesses: db absent before create, started/migrationStarted/migrationFinished/seedFinished marks, db present after; complete migration/seed transcript artifacts preserved | armed |
| T6.2 | Canonical-name freshness | `UAT_RUN_ID` minted once; db/output names include pin8+runtag12; no retry reuses a prior canonical name | armed |
| T6.3 | Consumer acceptance of canonical identity | live harness preflight must accept generated db name compositionally (pin8 == `UAT_RC_SHA.slice(0,8)`, runtag12 == hyphen-stripped run id prefix). Original CI-CN-1 harness closure is second-lane PASSed by Arman `bfeae1fa`; re-verify exact final landed bytes. ARMAN-CN-4 rollup compositional repair has patch-level dual PASS (`14488a0f` + `4b52bd16`) but still requires composed exact-tree validation on final bytes | armed |
| T6.4 | Path-domain containment | probe absolute POSIX, Windows drive-letter, relative, dot segments/trailing slash; inside-repo and relative roots must refuse/canonicalize safely. Original CI-CN-2/3 ordinary drive-letter/relative vectors were second-lane PASSed by Arman `bfeae1fa`, but CI Doctor `2a980b44` FAILed containment closure on extended-length Windows spelling (`//?/C:/...`) accepted/emitted inside-repo. Treat containment as OPEN until class-wide canonicalization/fail-closed repair is independently reprobed; exact final landed bytes still require verification | armed; containment-open |
| T6.5 | EG canon inputs exact | `node lane-evidence/atlas/uat-execution/harness/gen-eg-inputs.mjs --check` must exit 0. Current baseline fails only on one trailing LF byte in `eg-meta.json`; do not wave | armed |
| T6.6 | Emitter lineage | every artifact emitted by post-repair machinery; producer/validator bytes hash-verified against reviewed-and-landed bytes, never lane-local edits | armed |
| T6.7 | Validator independence | validating lane/codepath differs from producing lane; validator identity and hash recorded | armed |
| T6.8 | Independent artifact hash recompute | `sha256sum` every binder artifact independently; compare manifest values using LF-canonical blob bytes | armed |
| T6.9 | Ordered UAT/G12-last | verify execution journal/order: `g11 -> chain complete -> decline -> suspend-then-consent -> g00-g03 -> eg-all -> contractor probes -> g14 -> g12 LAST` per current operator checklist; disbursement collision probes executed in binding environment with witnesses | armed |
| T6.10 | Synthetic-email canary / OBS-1 guardrail | estate identity entities remain zero non-`@example.invalid` with no exceptions. CTO `0e6606a1` adjudicates legal-template carrier self-identity as template configuration, not estate data, but binding reliance requires Security verification that no outbound recipient resolution path sources recipients from legal content/templates; absence of that probe = unexecuted/nonbinding guardrail | armed |
| T6.11 | Rehearsal-substitution flags | any artifact tracing to pre-pin rehearsal, pre-repair emitters, or lane-local DB is non-binding; provenance-only labels mandatory | armed |
| T6.12 | Waiver-decision soundness | enumerate every exercised waiver/exemption; each must cite a CTO canon adjudication. Unadjudicated waiver = binding defect | armed |
| T6.13 | Server/build/environment attestation | exact commit, clean tree, loopback-only server, controlled credential absence, build ID/readiness matching, APP_ENV nonproduction; captured by machine witness, not operator prose | armed |
| T6.14 | Quarantine/disposal | database/output quarantined for review; no deletion before independent review completes | armed |

## Ariel execution allocation readiness

Ready now without quiet window: T1-T5 mechanical git/canon/API verification; T6.5-T6.8/T6.10-T6.12 artifact/provenance recomputation once artifacts exist.

Requires coordinator routing and valid pin/quiet window or cloud execution: provisioning, build/server attestation, ordered mutating UAT drivers, live preflight, binding-environment collision probes. Ariel will mark those UNEXECUTED until actually run.

## Pre-committed escalation conditions

Escalate through lane-evidence immediately if any of these are observed: reviewed-tree hash differs from landed tree; CI green conclusion with validate skipped; scanner output empty; artifact hash mismatch; canonical db identity rejected by live harness; output root inside repo accepted in any spelling; migration transcript absent; synthetic estate contains non-`example.invalid`; any waiver lacks CTO adjudication; rehearsal artifact appears in binding chain; scanner decoupling proceeds without Pluto/Viktor assurance evidence; pin record omits a required claim restriction or represents a residually weak security capability as fully certified.
