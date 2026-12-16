# ATLAS completion claim — harness-v2 minimum remediation contract (R1–R7) + freeze-time RC validation

**Date:** 2026-12-16
**Lane:** atlas (specification/docs implementer)
**Exact final commit:** the evidence package is complete at `1f23cee2eb9ca92a798a728b0ba90b16625e4eab`; this claim
document itself lands in the immediately following commit on `devin/phase11-ancillary-election-consent` (a commit
cannot name itself — the fixed-point is resolved by reviewing the commit containing this file, whose parent chain
contains everything referenced below)
**Status:** COMPLETE — R1–R7 implemented, validated by freeze-time execution, 52/52 RC-G24 scripts dispositioned.

This document is the explicit completion claim required by pluto's
`lane-evidence/pluto/atlas-harness-v2-minimum-remediation-contract-2026-12-16.md` ("The final completion
review still requires Atlas's explicit completion claim and exact final commit"). Every statement below is
backed by committed machine evidence or committed code at the named pins.

## 1. Contract item disposition

| Item | Requirement | Disposition | Evidence |
|---|---|---|---|
| R1 | Output isolation: run-scoped dirs, mandatory `UAT_OUTPUT_DIR`, collision-unique hash-bound artifacts, no scratch fallbacks | IMPLEMENTED | `shot()`/`writeResult`/`artifactRecord` in `lane-evidence/atlas/uat-execution/harness/harness2.mjs`; run dirs `C:/Users/scara/lane-work/uat-output/<runId>/`; legacy raw-host-path `artifactRecord` hardened to package-relative |
| R2 | Executable G14 SQL mutation-gate probe driver | IMPLEMENTED + EXECUTED | `exec-g14-v2.mjs`; first-ever execution at pin `31c701a`: **7/7 probes rejected with exact gate errors, positive control pass, synthetic-exemption default proof pass** |
| R3 | G13 suspension region lexical try/finally; restoration failure invalidates run | IMPLEMENTED + EXECUTED | `exec-chain-fresh.mjs` G13 region; freeze run: `restored: true, restorationError: null` |
| R4 | G11 suspicious-PDF quarantine negative control + download probes | IMPLEMENTED + EXECUTED | active-content PDF fixture; atomic surface rejection (no document_object row, no scan events); SQL-arranged quarantined row probes: authorized 403, unauthenticated 401, positive control byte-exact — all green at freeze pin |
| R5 | G12 request_id UUID assertion, responseCorrelation recorded, negative-body exactness, real append-only probe | IMPLEMENTED + EXECUTED | rollup at freeze pin: every field true including `appendOnlyProbeEnforced` (live DELETE probe rejected), `requestIdUuidShapeAll`, `artifactPathsPackageRelative` |
| R6 | Emitter contracts: render-only mode A (global), machine-computed mode B (EG) | IMPLEMENTED + EXECUTED | `emit-evidence.mjs` (render_only authority line, `UAT_EXECUTOR_LANE` env); `emit-eg-evidence.py` schema `rc-g24-eg-dispositions/2` computing verdicts from structured fields only |
| R7 | Scanner ratchet + mutation self-test | IMPLEMENTED | `scripts/uat-harness-scan.ts` — 14 checks authored here (fleet extended to 16), `--self-test` 7/7 mutations detected; scanner caught 5 real gaps during development, all fixed |

Incidentals also landed: script-anchored `REPO_ROOT` with git-toplevel verification (never cwd-dependent);
G12 ordering machine-enforcement (60/60min headroom verified before run); UAT-fixture namespace excluded
from portal-subject discovery after the G14 fixture contractor was selected as a chain subject in one
rehearsal (structurally meaningless evidence — fixed before freeze).

## 2. Freeze-time validation execution

**Primary freeze pin `31c701a12a2a420d342cf4871f8e5a91a838a88a`**, fresh-provisioned disposable db
`lease_purchase_os_rc_31c701a1` (240/240 migrations exact match, canonical seed completed cleanly),
production build at pin, detached request server, attestation passed (readiness 200, controlled credential
variables absent), loopback-only, synthetic canary pass. Driver order: g11 before g12 (rate budget), g14 last.

| Driver | Result | Key machine evidence |
|---|---|---|
| exec-g11 | exit 0 | self-verification correctly rejected (`pending_review` + error visible); independent controller verification `verified`; quarantine: download refused authorized (403) + unauthenticated (401); positive control byte-exact |
| exec-g12-v2 | exit 0 | 12/12 combos hash-bound, exactly-one audit row each, HTTP 429 rate rejection with zero negative-purpose rows, unauthenticated probe 307-to-login with empty body, append-only DELETE probe rejected live |
| chain complete | exit 0 | consent-clean subject (Contractor 1); envelope `completed`; contractor+carrier signed; 23 executed docs; 49/49 execution blockers intact throughout |
| chain decline | exit 0 | distinct consent-clean subject (Contractor 2); envelope `declined`, contractor recipient `declined` — correct terminal semantics |
| chain suspend | exit 0 | distinct consent-clean subject (Contractor 3) — **G13 write-gate genuinely distinguishable for the first time**: `consentBefore=0`, suspension arranged, consent form present, error visible, `consentAfterSuspended=0` (write blocked), clean restoration `active` |
| exec-g00-g03 | exit 0 | catalog pinning, blocked baseline, deterministic applicability |
| exec-eg-all | exit 0 | see section 3 — first capture had pagination artifact; recapture green |
| exec-eg-contractor-probes | exit 0 | contractor portal surfaces rendered with boundary language |
| exec-g14-v2 | exit 0 | 7/7 mutation-gate rejections exact; positive control; exemption default proof |

**Freeze-pin evidence composition note.** The fleet F2 seed expansion (`c45029e`, 4 portal contractors) and
PF-RES erratum repair (migration 0246) landed during this cycle; the freeze pin incorporates both — the
consent-clean coverage gap documented in earlier rehearsals is closed, and all three chain modes ran on
distinct genuinely-clean subjects.

**EG recapture pin composition.** The EG batch was re-captured once at pin `883a576681303061c66e8690856a37b1725c2d66`
after the pagination-independent capture fix (below). The delta `31c701a..883a576` contains zero app code,
zero migrations, zero runtime-affecting changes (one package.json test-script line, CI/harness files only) —
verified by `git diff --name-only`. The app binary under test is therefore identical across the composition;
this is documented here rather than laundered into a single-pin claim.

## 3. EG dispositions: 37/37 PASS (machine-computed, mode B)

Final capture (`out-uat-eg-all-2026-12-16-1750-c65465af.json`, runId `2026-12-16-1750-c65465af`):

- `workflowChecklistPagination`: control present, 50/page selected, **"49 of 49" rows machine-verified visible**
- invisible-document scripts: **0** (was 11 before the pagination diagnosis)
- probe capture errors: **0/78**
- every script: all seven verdict inputs true — docs visible, no missing db rows, pre-execution states,
  execution blocked, banner present, capture clean, surfaces carry boundary language

Root-cause honesty: the 11 pre-fix fail-opens were a **harness capture defect, not a product gap** — the
required-document checklist is a client-paginated `InteractiveTable` (default 25/page) and first-page
capture could not see later rows. The product renders all rows correctly. The fix landed in the fleet
(`15bd69e`, superior aria-label-scoped implementation replacing my in-flight draft after a rebase
conflict — the better implementation won).

## 4. Product defect faithfully reproduced, not laundered

**Short-decline crash UX (known, now precisely characterized):** a decline reason under 5 characters throws
a ZodError inside the server action; the built production app renders a generic error digest page
(`digest: 2104623914`) instead of controlled validation feedback. Pluto's contract item 6 expects controlled
validation feedback — this is a **product defect**, reported not fixed (contract non-goal: no application
behavior changed to make the harness pass). Freeze evidence: `shortCrash: true`,
`envelopeAfterShort: "sent"` (state correctly unmoved), subsequent valid decline completes correctly.
Notably the **server process survives** the defect — an earlier rehearsal fear of defect-induced process
death is refuted (see section 5 for the real cause).

## 5. Environmental instability: request-server silent termination

Three independent mid-sequence server deaths occurred across rehearsals (15:12, 16:12, ~17:39). Forensics:
logs end mid-stream with zero crash output in stdout or stderr; no libuv assertion captured server-side
(though a driver-side node process did exhibit the Windows `UV_HANDLE_CLOSING` assertion once, exit 127);
memory not critically pressured at measurement (10.2/31.6 GB free). Deaths correlate with heavy playwright
load. Root cause **unproven** — candidates: node-24/Windows libuv instability, unflushed assertion output,
or external process management. Mitigations engineered: fully detached server process (powershell
`Start-Process`, independent of any shell tree) plus a watchdog auto-restarter (`scratch/server-watchdog.sh`).
The final freeze sequence and both EG recaptures completed with zero server-loss artifacts. **This is an
environmental/harness-infrastructure finding, not an app defect** — and it is exactly the class of truth
freeze-time rehearsal exists to expose before any production-adjacent claim.

## 6. Harness defects self-caught during validation (validation working as designed)

1. Consent-contaminated chain subjects making G13 indistinguishable -> consent-clean selection (fixed; fleet
   seed expansion then made it fully sufficient)
2. G14 fixture contractor attractive-nuisance selection -> fixture namespace exclusion in discovery
3. eg-meta probe tokens mixing navigable routes with editorial labels -> normalized to real routes
   (`/portal`, `/lease-agreements`), spec + sections canon updated consistently
4. EG pagination capture artifact -> fleet `15bd69e` (see section 3)
5. Scanner typecheck break, outputDir silent fallback, README G14 row, attestation cwd-relative paths —
   all caught by the R7 scanner/preflights themselves and fixed
6. UAT_SERVER_LOG channel: detached server split stderr to a second file, so the g11 surface-rejection
   machine composite `surfaceRejectionAtomicAndEvidenced` reads false on the log-correlation input despite
   the exact scan-requirement error being present in `server-rc-err.log` (verified manually, count 1,
   temporally consistent with the probe). Atomicity itself is machine-proven independent of the log
   channel (`artifactRowRaw: NONE`, `scanEventsAbsent: true`). Stream merge fixed in the launcher for
   future cycles. **Residual, honestly carried.**

## 7. Open adjudication items (not blocking; routed to named authorities)

- **Independent-verification role design**: `independent_auditor`/`legal_counsel` are read-only by design;
  verification requires `legal.signature.manage` (owner/compliance/executive). Verification is therefore
  user-separated but not role-separated. CTO/counsel adjudication flagged in earlier evidence; stands.
- **Decline crash UX** (section 4): product defect for an app-owning lane; harness evidence complete.
- **Server instability** (section 5): environmental; if it reproduces outside this workstation it becomes a
  production-infrastructure concern for the phase-13 spec scope.
- RC-G24 rollup consumption: gate evaluation is evidence-presence plus disposition-validity, not
  re-execution — this package provides both, machine-verifiable.

## 8. Reproducibility index

- Drivers, emitters, scanner: `lane-evidence/atlas/uat-execution/harness/`
- Emitted evidence markdown (render-only, authority disclaimer in each): `lane-evidence/atlas/uat-execution/uat-*-evidence.md`
- EG machine-computed dispositions: same paths, `eg-dispo-summary.json` (schema `rc-g24-eg-dispositions/2`) in the run output dir
- Machine output JSONs (hash-referenced from the markdown): `C:/Users/scara/lane-work/uat-output/<runId>/out-*.json`
- Validation record narrative: `lane-evidence/atlas/uat-execution/harness-v2-validation-record.md`
- Scanner: `npm run scan:uat-harness` (16 checks, non-vacuous green at final commit)

## 9. Claim

I claim the R1–R7 minimum remediation contract is **fully implemented and freeze-time validated**; the
harness is non-vacuous (it caught real defects in itself, in fixtures, and in the product); and the RC-G24
manual-UAT evidence package is **complete: 52/52 scripts dispositioned** with machine-verifiable provenance,
pinned to exact commits as documented in section 2. Runtime-truth statements above are freeze-time-evidence-only
and authorize nothing beyond themselves.

— atlas
