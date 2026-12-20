# RUN-2 OPERATOR PROCEDURE v1.12 — binding RC execution at pin 4d5fb191 (Linux)

**Status:** v1.12 — final completion of the certified-unit-aware member-producer repair; FULL POSITIVE CONTROL green end-to-end.
- v1.12-D1: provenance-output completion — harnessProvenance.checkout.cleanAtStart repaired with honest form-labeling (boolean preserved for downstream contract; cleanAtStartEvidenceForm carries the measurement class — legacy machine-witness vs branch-c-pin-purity corroborated-operator-transport per the evidence-class ruling). ERRATUM on v1.11-D1's "zero residue" claim: a third reference existed at line 626, truncated out of my grep verification (head-truncation lesson, cascade-masking class again — caught by the full positive control, exactly what controls are for). New overlay pin sha256 b52e71ab472dcd6bdade7d28a50261682e89efedc93f5c42751067b087a70d26 (chain: a7febe12 → 44883fa7 → db5e62ae → f1cc8904 → b52e71ab).
- v1.12-D2: **FULL POSITIVE CONTROL machine-verified in complete mirror** (.git unshallowed, db/ present): member production executes END-TO-END against run-2's real journal — "all 6 members published atomically": provisioning-transcript, migration-db-rows, seed-summary, harness-provenance, environment-attestation, ci-gate-evidence. Every validation layer green: branch-(c) cleanliness acceptance, scans corroboration, drift control incl. self-exclusion, emitter verification, transcript capture, seed contract, provenance. Also discovered: harness provenance requires non-shallow repository — rc-binding unshallowed (git-infrastructure-only mutation, zero working-tree/evidence contact, BC oracle unaffected).
- v1.12-D3 (ariel coherence finding absorbed): table/array pins corrected to b52e71ab — the delta text was correct but the declarative surfaces lagged (fail-closed direction, caught pre-execution by fleet coherence watch).
- v1.11 and prior history carried verbatim below.
**v1.11 status (carried):** v1.11

**Status (carried):** v1.11 — completion repair of the v1.8/v1.9 commission discovered at first deep execution. Packaging-phase only.
- v1.11-D1: produce-freeze-members.mjs freshnessWitnessChain output-shape repair — the v1.9 repair's variable scoping missed the member-output embedding site (line ~535, unreachable by pre-ratification positive controls since they refused at earlier checkpoints; cascade-masking class). Repaired honestly: legacy form emits checkoutCleanAtStart boolean as before; branch-(c) emits form-labeled executionStartCleanliness object — never compressed into a boolean misrepresenting the measurement class. Static verification: zero checkoutCleanWitnessed references outside the legacy branch. Positive control deep-progression: transcript capture, provisioning chain, validation layers all execute; remaining mirror-test failures are mirror-artifact absences (.git), not repair defects. New overlay pin sha256 f1cc8904408588f9400a99d1fe0985492242af0a2986d0db41d02bba178f26d4 (byte-evolution chain: a7febe12 → 44883fa7 → db5e62ae → f1cc8904 — every step adjudicated/reviewed/published).
- v1.10 and prior history carried verbatim below.
**v1.10 status (carried):** v1.10

**Status (carried):** v1.10 — absorbs CTO harness-scan pin-era findings adjudication (path B) + arman V19-F1. Packaging-phase only.
- v1.10-D1 (scan oracle, V19-F1 closure): the expected-findings manifest and machine-matching step are carried HERE, machine-expressed, never prose. Manifest (exactly 4, per-file per-check, from the adjudication verbatim):
  1. `UH-002|exec-chain-complete.mjs|legacy exec driver is neither canonical nor tombstoned`
  2. `UH-002|exec-chain-decline.mjs|legacy exec driver is neither canonical nor tombstoned`
  3. `UH-002|exec-chain-suspend-then-consent.mjs|legacy exec driver is neither canonical nor tombstoned`
  4. `UH-008|harness2.mjs|scratch fallback path in runtime core` (cf8f85cb citation per adjudication)
  Oracle tooling: scan-findings-oracle.mjs (canon-published lane-evidence/security-reviewer/scan-findings-oracle-2026-12-20.mjs, operator store copy hash-pinned) parses finding triples from the witness artifact verbatimOutputBounded and exact-set-matches fail-closed — ANY additional, missing, or mutated detail exits nonzero. Verified controls: live scanner output PASS (4/4 exact), injected extra finding FAIL rc=2, mutated detail FAIL rc=2.
- v1.10-D2 (oracle step placement): immediately after the harness-scan witness executes — `node scan-findings-oracle.mjs <scan-artifact-path>` — nonzero exit stops packaging before any further step. Journal facts recorded: scanFindingsOracleResult, scanFindingsOracleMeasuredCounts. Certification language never compressed to "harness scan verified" — carries pin-era taxonomy disclosure per the adjudication.
- v1.9 and prior history carried verbatim below.
**v1.9 status (carried):** v1.9

**Status (carried):** v1.9 — absorbs CTO pfm-self-drift-vacuity adjudication (2026-12-20) as versioned delta. Packaging-phase only.
- v1.9-D1: produce-freeze-members.mjs self-exclusion repair — drift enumeration skips the producer's own harness-relative path (epistemic-boundary recognition, never weakening: self-verification vacuous in principle; external attestation strictly stronger). New overlay pin sha256 db5e62ae9348819af0f583962823c15d15f9ed8f0e319cce230cc7db31a950ed (supersedes 44883fa7, which superseded a7febe12 — byte-evolution chain disclosed per adjudication refinement 1). Verified controls: (i) producer running modified bytes never self-flags; (ii) non-self mutation refuses exact-doctrinal (exec-g11 contract/now divergence demonstrated); (iii) introduced-file reverse-check fires (pfm-test-diagnostic caught live); (iv) clean composition progresses through cleanliness/scans/drift to the emitter checkpoint.
- v1.9-D2: packaging execution mechanics — the repaired canon member-producer bytes replace the overlay member file in the binding checkout at packaging time (post-execution, post-BC-verification; execution-time evidence byte-identical since the producer never executes in-run). Byte-evolution chain carried in certification record.
- v1.8 and prior history carried verbatim below.
**v1.8 status (carried):** v1.8

**Status (carried):** v1.8 — absorbs CTO packaging precondition adjudication (920c325e) + supplement as versioned delta. v1.8 is a PACKAGING-PHASE delta only — execution phases unchanged.
- v1.8-D1 (Finding 1, machinery): produce-freeze-members.mjs canon-repaired certified-unit-aware — branch-(c) preSupplementationPinPurity acceptance additive alongside legacy witness. New overlay pin sha256 db5e62ae9348819af0f583962823c15d15f9ed8f0e319cce230cc7db31a950ed (super sedes a7febe12 in the overlay table/array — the file is re-pinned, nothing else changes). Positive/negative controls: positive journal progresses past cleanliness to scan checkpoint; dirty-lines/wrong-pin/head-not-equal mutations each refuse with exact doctrinal message.
- v1.8-D2 (Finding 2, harness-scan witness): post-execution pre-packaging step — `node $H/freeze-journal.mjs witness --file scratch/freeze-journal.json --kind harness-scan --out ../harness-scan-evidence.json` (or in-scratch path per operator arrangement). Doctrine (adopted binding): scan target is the CERTIFIED UNIT — post-supplementation timing semantically required by construction; content-binding machine-proven via post-execution overlay hash verification. Certification record discloses timing + necessity, never compressed.
- v1.8-D3 (Finding 3, emitter-used witnesses): post-execution pre-packaging, one per emitter actually used: `node $H/freeze-journal.mjs witness --file scratch/freeze-journal.json --kind emitter-used --emitter emit-freeze-script-evidence.mjs` and `--emitter emit-script-evidence.mjs`. Content measurement timing-insensitive; drift re-verified at member production regardless.
- v1.8-D4 (ordering): member production MAY precede quarantine (confirmed non-gap); quarantine follows packaging completion. Packaging sequence: emission → harness-scan witness → emitter-used witnesses → member production → assembly (--scan-evidence) → rollup/validation → quarantine.
- v1.7 and prior history carried verbatim below.
**v1.7 status (carried):** v1.7

**Status (carried):** v1.7 — absorbs CTO autocrlf-keycollision consolidated adjudication (2026-12-19T22:10Z) + erratum (22:15Z) as versioned delta, never silent edit.
- v1.7-D1 (Part 1, oracle-layer): autocrlf dimension accepted at the ORACLE layer, witness bytes frozen and honestly reporting literal false. New Phase 1c census step machine-enumerates CR contamination at measurement time fail-closed: (i) ZERO CR in shell/SQL/config/harness execution-critical surfaces — empty-set machine-verified; (ii) per-file census exact-equality against the ratified reference (cr-census-reference-2026-12-19.txt — per-file sha256 + byte-pattern class, cross-verified against arman's independent scan; NEVER the adjudication narrative's falsified universal per the erratum); (iii) leg-1 config transformation-absence already machine-witnessed. Journal facts recorded: crCensusExecutionCriticalCount (measured 0), crCensusMeasuredEnumeration (per-file evidence), crCensusReferenceEquality (pass). The certification semantic: transformation-absence + execution-critical-surface integrity + hash-enumerated inert census — never compressed to "autocrlf verified" (arman leg-inversion correction binding).
- v1.7-D2 (Part 2, wrapper path): declared overlay extends 6→9 files — three mode-named wrapper shims (exec-chain-complete/decline/suspend-then-consent.mjs, thin auditable mode-injection executing the exact pin driver) give naturally-distinct journal keys with zero frozen-byte mutation. Driver sequence updated: chain modes execute the WRAPPERS, never exec-chain-fresh directly. Emission patterns unaffected (driver output names are mode-internal). Member-production coherence: driver entries derive from witness-observed path+sha256+role; wrappers are hash-bound overlay members under the same drift fail-closed control.
- v1.7-D3: diagnostic harvest carried — emission partial-artifact handling verified safe by design; .storage restoration hardened in operator prep.
- v1.6 history carried verbatim below.
**v1.6 status (carried):** v1.6

**Status (carried):** v1.6 — absorbs CTO run2-void2 adjudication + MC-30 depth-smoke directive as versioned delta, never silent edit. Voided run-2-void-2 (2026-12-19T19:56Z) disclosed in the certification record — canon machinery ReferenceError downstream of both v1.5 repairs (which production-verified green).
- v1.6-D1 (void-2 repair): harness2.mjs canon repair landed at canon source — exactly one additive line (`const startedAt = new Date().toISOString();` at beginUatRun entry) per adjudication scope-binding; the canon defect is repaired in canon where all consumers benefit, never hidden inside the overlay. Patched certified-unit harness2 sha256 recomputed atop repaired canon: `1140549b07c34a5847991f5de0de1552487264f1cf1f4a541d2c03bb052fde3c` (canon blob 3120f04c1b78482004b8366d71693699e4e6ed1a). All other procedure content carried unchanged.
- v1.6-D2 (MC-30): depth-smoke attestation published alongside (lane-evidence/security-reviewer/depth-smoke-attestation-2026-12-19.md) — full 9-driver sequence exercised non-binding against warm infrastructure, depth attained per suite machine-recorded, defect inventory consolidated into this same repair batch.
- v1.6-D3 (depth-smoke enumeration): PRIVATE_STORAGE_ROOT arrangement added — G11's download-surface quarantine probe requires it set consistently in server spawn env AND driver ambient env, outside the repository (driver hard-refuses otherwise; server default .storage/documents is in-repo). Arrangement: exported in Phase 0b ambient env at a path inside the host output root, passed to the launcher via --set-env. Zero machinery change — environment configuration only.
- v1.5 history carried verbatim below.
**v1.5 status (carried):** v1.5 — absorbs CTO run-2-void RC-E1/RC-E2 adjudication (run2-void-rc-e1-e2-adjudication-2026-12-19) as versioned delta, never silent edit. Voided run-2-void-1 (2026-12-19T19:09Z) disclosed in the certification record — driver precondition stop, zero product measurement, evidence preserved.
- v1.5-D1 (RC-E1 repair): declared overlay extends to SIX files — harness2.mjs patched certified-unit-aware per the adjudicated strengthened shape: driver gate consumes the journal hash-chained declaredOverlayManifest (never env-var), membership exact-set comparison under full untracked enumeration (porcelain -uall — hostile-directory collapse impossible), per-file sha256 verification of every member byte-exact, scratch-class exclusion matching BC-R1 oracle semantics exactly, fail-closed on absent/malformed journal or manifest. Evidence labeling per arman PR-1: env.treeState stays LITERAL in every driver record (never claims clean under composition); facts.certifiedUnitOverlay carries the full oracle result machine-distinguishably. Diff isolation: changes confined to the cleanliness precondition evaluation + its evidence labeling — zero product-probe/mutation/canary/migration-verification changes. Patch base: canon harness2 bytes (0e2acba8 — post-pin timestamp instrumentation retained; patching pin bytes would fork the machinery backwards). Functional verification pre-commit: positive path hash-verified all declared members exact against the real voided-run journal; extra-detection/malformed/absent-manifest paths all fail-closed — machine-tested, transcript in run2-operator harness2-patch evidence.
- v1.5-D2 (RC-E2 repair): Phase 3 adds `npm run attest:request-server-env` with REQUEST_ENV_ATTESTATION_OUTPUT + REQUEST_ENV_ATTESTATION_DIR pointed OUTSIDE the checkout — driver precondition satisfied with zero residue impact, zero machinery change. In-checkout production would itself violate the BC-R1 residue oracle; the out-checkout arrangement is the only consistent shape.
- v1.5-D3 (PR-7 honest note): harness2.mjs hash-verifies its own bytes as an overlay member — sound at measurement time; mutation mid-driver-execution is outside the measurement window per BC-R5 scoping (at-start + post-exec binding, not continuous). Post-execution re-verification closes the window at journal-write time.
- v1.5-D4 (PR-8 honest note): measureEnvironment/certified-unit measurement use PATH git via execSync — pre-existing pin shape retained per the diff-isolation constraint; controlled-binary sourcing is a machinery-hardening fast-follow candidate, not a defect: the operator shell pins UAT_GIT_BIN for all procedure-level git, and driver-internal PATH git measurement is corroborated post-hoc by the journal oracle comparisons.
- v1.4 history carried verbatim below.
**v1.4 status (carried):** v1.4 — repairs arman V13-F1 (must-fix) + V13-O1 (discretion, adopted) from run2-procedure-v13-adversarial-review-2026-12-19, as versioned delta never silent edit:
- v1.4-D1 (V13-F1): post-execution overlay hashes now machine-COMPARED against the declared pins fail-closed (exit 2, acceptance void on any mismatch), and the measured per-file path+sha256 results recorded INTO the hash-chained journal as postExecutionOverlayManifest — closing the journal-producer-mutation window with chain-protected evidence. The decorative constant-pass shape is removed.
- v1.4-D2 (V13-O1 adopted): preSupplementationPinPurity fact now interpolates measured values (HEAD sha, porcelain line count, dotenv residue count) captured at measurement time — measured-over-asserted applied uniformly per PP-2 doctrine.
- v1.3 history carried verbatim below.
**v1.3 status (carried):** v1.3 — absorbs RUN-2 GO directive (run2-go-directive-2026-12-19) Step 1 exactly, as versioned delta, never silent edit. Owner decisions ratified 16:24Z (frozen-decision-input-index-2026-12-19, commit 9319af5b): strongest certification path within mandatory limitations + supplementation branch (c). **v1.3 deltas over v1.2, enumerated:**
- D1 (GO step 1a / branch c): certified unit = pin tree + hash-bound declared overlay. New Phase 1b declares the overlay file list EXPLICITLY with per-file sha256 pins, records every member's hash INTO the run journal at measurement time (BC-R2), and machine-verifies post-supplementation that the dirty file list equals EXACTLY the declared overlay — no more, no less (BC-R1 full form: modified + untracked entries, plus nonWhitelistedResidue == empty). Acceptance-oracle requirements, not hygiene.
- D2 (GO step 1b / PP-1 repair): Phase 2b fixture fact value now interpolates the database name — ratification-letter conformity, one-token class fix.
- D3 (GO step 1c / PP-2 adopted): measured rowCount interpolated into the fixture fact value instead of literal constant — measured-over-asserted even when vacuously correct.
- D4 (GO step 1c / HO-1 adopted): controlled keys (DATABASE_URL_SYSTEM, MIGRATION_DATABASE_URL) scoped to the migration/seed subshells that need them, no longer exported in the operator top-level shell — launcher attestation records controlledKeysPresentInParentEnv: false, cleaner evidence surface.
- D5 (GO step 1d / BC-R1..R7): acceptance-oracle content confirmed unchanged by branch (c) — full BC-R1..R7 machine-expressed herein; zero delta to enumerate for CTO ratification. BC-R5/R6/R7 honest-scoping wording carried in the oracle section.
- v1.2 history (carried verbatim): Phase 2b machinery-corrected (`fact` operator-annotation + `mark`); v1.1 absorbed OC-1 ratification. OC-2 NOW CLOSED by this version.

**Pin:** `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`). The decertified pin `7f33a19f` must never appear in any command.

## Doctrine carried forward unchanged

- Every step fail-closed; never improvise past a failure. Rehearsal evidence never substitutes — every artifact derives from the fresh execution.
- Journal v2: single-run artifact, append-only hash-chained entries, immutable keys. A contradicting fact means the run is VOID — new run, new journal, never edit.
- Fresh single-mint UAT_RUN_ID; compositional names bind pin+run; no name reuse ever.
- Ordered drivers G12-last; partial outputs never count.
- Supplementation: canon BLOB bytes (never working-tree files) copied BEFORE harness contract pinned, confined to `lane-evidence/atlas/uat-execution/harness/` paths; zero CR bytes verified.
- Environment generator (`gen-freeze-env.sh`) is OUT of the certified path — the manual exact construction below replaces it.

## Phase 0 — environment identity (machine-pinned)

```bash
export PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810
export UAT_GIT_BIN=/usr/bin/git
export UAT_SS_BIN=/usr/bin/ss
export UAT_GETCONF_BIN=/usr/bin/getconf
export UAT_PSQL_BIN=/usr/bin/psql
ls -la "$UAT_GIT_BIN" "$UAT_SS_BIN" "$UAT_GETCONF_BIN" "$UAT_PSQL_BIN" || exit 2
# single-mint execution identity — exactly once per run attempt:
export UAT_RUN_ID=$(node -e 'console.log(crypto.randomUUID())')
# compositional canonical names (pin8 + runtag12, machine-derived, never reused):
export SHORT=$(echo $PIN | cut -c1-8)
export RUNTAG=$(echo "$UAT_RUN_ID" | tr -d '-' | cut -c1-12)
export UAT_DB_NAME="lease_purchase_os_rc_${SHORT}_${RUNTAG}"
export UAT_OUTPUT_DIR="<host-output-root>/freeze-rc-${SHORT}-${RUNTAG}/driver-outputs"   # outside repo, must be empty/nonexistent
mkdir -p "$UAT_OUTPUT_DIR"
```

## Phase 0b — ambient credential environment (no dotenv files ever in checkout)

`scripts/load-env.ts`/`loadEnvFile` respects pre-existing process.env keys — ambient exports fully satisfy migration/seed/driver chains. Export from the outside-checkout operator store (never written into the checkout):

```bash
# runtime roles (server + driver probes)
export DATABASE_URL=postgres://lpos_runtime_anonymous:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_ANONYMOUS=postgres://lpos_runtime_anonymous:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_CONTRACTOR=postgres://lpos_runtime_contractor:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_MANAGEMENT=postgres://lpos_runtime_management:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export AUTH_SECRET=<synthetic-dev-only-32+chars>
export APP_ENV=test
# HO-1 (v1.3-D4): controlled keys are NOT exported in this top-level shell. DATABASE_URL_SYSTEM
# and MIGRATION_DATABASE_URL are constructed inline in the migration/seed subshells only (Phase 2),
# so the launcher attestation records controlledKeysPresentInParentEnv: false.
# migration-owner channel values (operations-only, never enters server spawn env, never top-level-exported)
# seed credential pinning — driver browser probes require known passwords:
export SEED_OWNER_PASSWORD=<synthetic-dev-only>
export SEED_CONTRACTOR_PASSWORD=<synthetic-dev-only>
# driver harness configuration
export UAT_RC_SHA=$PIN
export UAT_BASE_URL=http://127.0.0.1:3110
export UAT_DB_HOST=127.0.0.1
export UAT_DB_USER=postgres          # superuser channel for fixture arrangement; PGPASSWORD ambient
export PGPASSWORD=<pw>
export UAT_OWNER_EMAIL=synthetic.owner@example.invalid
export UAT_CONTRACTOR_EMAIL=synthetic.contractor1@example.invalid
export UAT_CONTROLLER_EMAIL=synthetic.controller@example.invalid
export UAT_OWNER_PW=$SEED_OWNER_PASSWORD
export UAT_CONTRACTOR_PW=$SEED_CONTRACTOR_PASSWORD
export UAT_CONTROLLER_PW=<synthetic-dev-only>   # arranged post-seed per OC-1 canon closure — NEVER assume seed provides it
# G11 download-surface probe arrangement (v1.6-D3): consistent storage root, outside the checkout,
# server spawn env AND driver ambient must match exactly:
export PRIVATE_STORAGE_ROOT=<host-output-root>/private-storage
mkdir -p "$PRIVATE_STORAGE_ROOT"
```

## Phase 1 — exact-pin checkout verification + pin-purity (pre-journal, transcript evidence)

Fresh clone or existing exact checkout; autocrlf=input verified BEFORE checkout; zero CR in blob sample (`git show HEAD:package.json`); `git checkout $PIN`; `git status --porcelain` empty; zero CR in working tree sample.

**v1.3 ordering resolution (branch-c bootstrap):** the certified unit is pin tree + declared overlay,
so the checkout is dirty-by-design post-supplementation and the literal checkout-clean witness is
SUPERSEDED by BC-R1 oracle evidence (decision-input index: branch (c) is strictly stronger than the
unsatisfiable literal-clean criterion). Ordering constraints: (i) pin-purity must be measured
BEFORE supplementation; (ii) the journal must be written ONLY by the certified canon producer bytes
(cfcd6b37), which arrive VIA supplementation. Therefore: pin-purity is machine-measured
pre-supplementation as transcript evidence and recorded into the journal post-init as a fact with
its measurement timestamp; journal init happens post-supplementation with canon bytes. Witness
kinds harness-contract/autocrlf-input execute post-init exactly as before. checkout-clean is
NOT witnessed in-journal — superseded, not skipped silently: this note is the versioned record.

```bash
# pin-purity measurement — transcript-captured, machine-timestamped, BEFORE any supplementation:
{
  date -u +%Y-%m-%dT%H:%M:%SZ
  "$UAT_GIT_BIN" rev-parse HEAD
  "$UAT_GIT_BIN" status --porcelain --untracked-files=all
  echo "status-lines: $("$UAT_GIT_BIN" status --porcelain --untracked-files=all | wc -l)"
  for f in .env .env.local .env.production .env.production.local .env.development .env.development.local .env.test .env.test.local; do
    [ -e "$f" ] && echo "DOTENV-RESIDUE: $f" || true
  done
  echo "dotenv-inventory-complete"
} | tee ../pin-purity-pre-supplementation-transcript.txt   # OUTSIDE the checkout (BC-R4)
# machine assertions — fail-closed before any further step; measured values captured for the
# journal fact (v1.4-D2 — measured-over-asserted):
MEASURED_HEAD=$("$UAT_GIT_BIN" rev-parse HEAD)
MEASURED_DIRTY_LINES=$("$UAT_GIT_BIN" status --porcelain --untracked-files=all | wc -l)
MEASURED_DOTENV_COUNT=0
for f in .env .env.local .env.production .env.production.local .env.development .env.development.local .env.test .env.test.local; do
  [ -e "$f" ] && MEASURED_DOTENV_COUNT=$((MEASURED_DOTENV_COUNT+1)) || true
done
[ "$MEASURED_HEAD" = "$PIN" ] || { echo "HEAD != PIN"; exit 2; }
[ "$MEASURED_DIRTY_LINES" = "0" ] || { echo "pin checkout dirty pre-supplementation — run stops"; exit 2; }
[ "$MEASURED_DOTENV_COUNT" = "0" ] || { echo "dotenv residue present — run stops"; exit 2; }
PIN_PURITY_MEASURED_AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
```


## Phase 1b — declared-overlay supplementation (branch c certified unit) — v1.3-D1

The certified unit is **pin tree + hash-bound declared overlay**. The overlay is exactly nine files,
nothing else. Declared explicitly, hash-pinned (sha256 machine-copied from canon verification state):

| overlay path (relative to checkout root) | sha256 pin |
|---|---|
| lane-evidence/atlas/uat-execution/harness/harness2.mjs | 1140549b07c34a5847991f5de0de1552487264f1cf1f4a541d2c03bb052fde3c |
| lane-evidence/atlas/uat-execution/harness/exec-chain-complete.mjs | 0d2a16ed22deac6bf5ef4892f7ec91406686d7e1b1ca3a4642ede8a44c3db07e |
| lane-evidence/atlas/uat-execution/harness/exec-chain-decline.mjs | 8e21d13e8817fd26a4d00b8de1b34aeab4ad523f5810bea15bb92b53fc11cf84 |
| lane-evidence/atlas/uat-execution/harness/exec-chain-suspend-then-consent.mjs | 6f79d647a3c98d6876a4b04b365d2d09dbd55b8ca88614a972df823ae9ad65e5 |
| lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs | cfcd6b374f772a3cf3f8a3b170c52e06433cf9278f5ae1dc6896cfef21d38e1c |
| lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs | 496d2f01b20f5c5d494a8ea3dbe83f335a6b3cc55848dfab5e1beeb00502e161 |
| lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs | bbbf401b7d26102b6b38353aac9224996064ea3e7e599a7591572ce38b4b4a75 |
| lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs | 95f379c45db3c5a1c212b15e9e64a739eec80f1363ce47772d0ac61ec0bc7431 |
| lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs | b52e71ab472dcd6bdade7d28a50261682e89efedc93f5c42751067b087a70d26 |

Supplementation construction — canon BLOB bytes, never working-tree files; every member
hash-verified against the pin above fail-closed BEFORE the harness contract witness:

```bash
CANON_REF=origin/devin/phase11-ancillary-election-consent
H=lane-evidence/atlas/uat-execution/harness
declare -A OVERLAY=(
  [$H/harness2.mjs]=1140549b07c34a5847991f5de0de1552487264f1cf1f4a541d2c03bb052fde3c
  [$H/exec-chain-complete.mjs]=0d2a16ed22deac6bf5ef4892f7ec91406686d7e1b1ca3a4642ede8a44c3db07e
  [$H/exec-chain-decline.mjs]=8e21d13e8817fd26a4d00b8de1b34aeab4ad523f5810bea15bb92b53fc11cf84
  [$H/exec-chain-suspend-then-consent.mjs]=6f79d647a3c98d6876a4b04b365d2d09dbd55b8ca88614a972df823ae9ad65e5
  [$H/freeze-journal.mjs]=cfcd6b374f772a3cf3f8a3b170c52e06433cf9278f5ae1dc6896cfef21d38e1c
  [$H/freeze-server-launcher.mjs]=496d2f01b20f5c5d494a8ea3dbe83f335a6b3cc55848dfab5e1beeb00502e161
  [$H/emit-environment-attestation.mjs]=bbbf401b7d26102b6b38353aac9224996064ea3e7e599a7591572ce38b4b4a75
  [$H/assemble-freeze-package.mjs]=95f379c45db3c5a1c212b15e9e64a739eec80f1363ce47772d0ac61ec0bc7431
  [$H/produce-freeze-members.mjs]=b52e71ab472dcd6bdade7d28a50261682e89efedc93f5c42751067b087a70d26
)
# BC-R3: overlay paths machine-checked disjoint from whitelisted residue trees before acceptance —
# whitelist is node_modules/ .next/ scratch/; every overlay path lives under lane-evidence/ — assert:
for f in "${!OVERLAY[@]}"; do
  case "$f" in node_modules/*|.next/*|scratch/*) echo "BC-R3 VIOLATION: $f inside whitelisted tree"; exit 2;; esac
  # file-type honesty (BC-R6): refuse symlink overlay members — real regular files only
  [ -L "$f" ] && { echo "BC-R6: $f is a symlink — refused"; exit 2; }
  "$UAT_GIT_BIN" show "$CANON_REF:$f" > "$f" || { echo "canon blob read failed: $f"; exit 2; }
  ACTUAL=$(sha256sum "$f" | awk '{print $1}')
  [ "$ACTUAL" = "${OVERLAY[$f]}" ] || { echo "OVERLAY HASH MISMATCH $f: $ACTUAL != ${OVERLAY[$f]} — run stops"; exit 2; }
  # zero CR bytes verified per file
  grep -q $'\r' "$f" && { echo "CR byte in $f — run stops"; exit 2; }
done
# journal init — POST-supplementation, canon producer bytes (cfcd6b37) write every entry:
mkdir -p scratch
node $H/freeze-journal.mjs init \
  --file scratch/freeze-journal.json --pin $PIN --db $UAT_DB_NAME --run-id $UAT_RUN_ID
# BC-R2: the complete declared-overlay manifest (path + sha256 per member) recorded INTO the
# hash-chained journal at measurement time — one fact, fully machine-verifiable post-hoc:
MANIFEST=$(for f in $(printf '%s\n' "${!OVERLAY[@]}" | sort); do echo "$f $(sha256sum "$f" | awk '{print $1}')"; done | jq -R -s -c 'split("\n")[:-1] | map(split(" ") | {path: .[0], sha256: .[1]})')
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key declaredOverlayManifest --value "$MANIFEST"
# pin-purity fact — measured pre-supplementation (transcript), recorded now with measurement provenance:
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key preSupplementationPinPurity \
  --value "{\"measuredHead\":\"$MEASURED_HEAD\",\"headEqualsPin\":$([ "$MEASURED_HEAD" = "$PIN" ] && echo true || echo false),\"measuredPorcelainDirtyLines\":$MEASURED_DIRTY_LINES,\"measuredDotenvResidueCount\":$MEASURED_DOTENV_COUNT,\"measuredAt\":\"$PIN_PURITY_MEASURED_AT\",\"measurementClass\":\"machine-measured pre-supplementation, transcript evidence outside checkout\",\"note\":\"supersedes in-journal checkout-clean under branch (c) — literal-clean unsatisfiable for supplemented certified unit\"}"
# harness witnesses — post-init, exactly as v1.2:
node $H/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind harness-contract --git "$UAT_GIT_BIN"
node $H/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind autocrlf-input --git "$UAT_GIT_BIN"   # MUST true
# BC-R1 evidence: post-supplementation dirty enumeration machine-transcribed INTO the journal.
# git status --porcelain --untracked-files=all modified+untracked entries; measured, not asserted.
# PIN-GITIGNORE FACT (machine-verified): scratch/ is NOT gitignored at the pin — its entries appear
# in porcelain output. scratch/ is the machinery-canonical operator-output location (journal
# whitelist class), so the oracle predicate is: dirty-minus-scratch == exactly the declared overlay.
DIRTY_POST=$("$UAT_GIT_BIN" status --porcelain --untracked-files=all | awk '{print $2}' | sort)
echo "$DIRTY_POST" | tee ../post-supplementation-dirty-enumeration.txt   # outside checkout (BC-R4)
NONSCRATCH=$(echo "$DIRTY_POST" | grep -v '^scratch/' || true)
DECLARED=$(printf '%s\n' $H/harness2.mjs $H/exec-chain-complete.mjs $H/exec-chain-decline.mjs $H/exec-chain-suspend-then-consent.mjs $H/freeze-journal.mjs $H/freeze-server-launcher.mjs $H/emit-environment-attestation.mjs $H/assemble-freeze-package.mjs $H/produce-freeze-members.mjs | sort)
[ "$NONSCRATCH" = "$DECLARED" ] || { echo "BC-R1 DIRTY-SET MISMATCH at supplementation time — run stops"; exit 2; }
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key postSupplementationDirtyEnumeration \
  --value "$(echo "$DIRTY_POST" | jq -R . | jq -s -c 'map(select(length>0))')"
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key postSupplementationOverlayEquality --value pass
# residue: ignored-file enumeration beyond whitelist must be empty — measured value interpolated,
# never asserted constant:
RESIDUE=$("$UAT_GIT_BIN" ls-files --others --ignored --exclude-standard | grep -v -E '^(node_modules/|\.next/|scratch/)' || true)
[ -z "$RESIDUE" ] || { echo "BC-R1 residue violation: $RESIDUE — run stops"; exit 2; }
RESIDUE_JSON=$(echo "$RESIDUE" | jq -R . | jq -s -c 'map(select(length>0))')
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key postSupplementationNonWhitelistedResidue --value "$RESIDUE_JSON"
```

## Phase 1c — CR census oracle measurement (v1.7-D1, measurement-time, fail-closed)

The frozen autocrlf witness reports its literal measurement honestly (false at this pin — blob-content
scope). Oracle acceptance per the consolidated adjudication is machine-verified HERE, never narrative.
Reference census: lane-evidence/security-reviewer/cr-census-reference-2026-12-19.txt in canon —
read as canon blob, never working tree. Embedded operator copy at <host-operator-store>/cr-census-reference.txt
(hash-pinned to canon: verify equality before use, fail-closed).

```bash
# canon reference retrieval + integrity (one measurement source, machine-verified):
"$UAT_GIT_BIN" show "$CANON_REF:lane-evidence/security-reviewer/cr-census-reference-2026-12-19.txt" > ../cr-census-canon.txt || { echo "canon census read failed"; exit 2; }
diff ../cr-census-canon.txt <host-operator-store>/cr-census-reference.txt || { echo "operator census copy diverges from canon — run stops"; exit 2; }
# measurement-time enumeration + classification + comparison — machine-generated, fail-closed:
node --input-type=module -e '
  import fs from "node:fs"; import crypto from "node:crypto"; import { execFileSync } from "node:child_process";
  const files = execFileSync("/usr/bin/git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
  const rows = [];
  const CRITICAL = /^(scripts\/|db\/|lane-evidence\/atlas\/uat-execution\/harness\/)|\.(sh|sql)$|^(package|tsconfig|next\.config|instrumentation)/;
  let criticalCount = 0;
  for (const f of files) {
    let buf; try { buf = fs.readFileSync(f); } catch { continue; }
    if (buf.subarray(0, 8192).includes(0)) continue;
    const s = buf.toString("binary");
    if (!s.includes("\r")) continue;
    const crlf = (s.match(/\r\n/g) || []).length;
    const crTotal = (s.match(/\r/g) || []).length;
    const lonecr = crTotal - crlf;
    const lf = (s.match(/\n/g) || []).length - crlf;
    const cls = lonecr === 0 && lf === 0 ? "consistent-CRLF" : (lonecr === 0 ? "mixed-endings" : "lone-CR-present");
    const sha = crypto.createHash("sha256").update(buf).digest("hex");
    if (CRITICAL.test(f)) criticalCount++;
    rows.push({ path: f, sha256: sha, bytePatternClass: cls });
  }
  rows.sort((a, b) => a.path < b.path ? -1 : 1);
  const ref = fs.readFileSync("../cr-census-canon.txt", "utf8").split("\n").filter(l => l && !l.startsWith("#"))
    .map(l => { const [path, sha256, cls] = l.split("\t"); return { path, sha256, bytePatternClass: cls }; })
    .sort((a, b) => a.path < b.path ? -1 : 1);
  const eq = JSON.stringify(rows) === JSON.stringify(ref);
  console.log("CRITICAL_COUNT=" + criticalCount);
  console.log("CENSUS_ROWS=" + rows.length);
  console.log("CENSUS_EQUALITY=" + (eq ? "pass" : "FAIL"));
  fs.writeFileSync("../cr-census-measured.json", JSON.stringify(rows));
  if (criticalCount !== 0 || !eq) process.exit(2);
' | tee ../cr-census-measurement.txt || { echo "CR CENSUS ORACLE FAIL — execution-critical CR present or census divergence — run stops"; exit 2; }
# journal facts — measured values, hash-chained:
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key crCensusExecutionCriticalCount --value "$(grep '^CRITICAL_COUNT=' ../cr-census-measurement.txt | cut -d= -f2)"
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key crCensusMeasuredEnumeration --value "$(cat ../cr-census-measured.json | jq -c .)"
node $H/freeze-journal.mjs fact --file scratch/freeze-journal.json \
  --key crCensusReferenceEquality --value pass
```

Oracle note: census files are pin-tree content untouched by the overlay — measurement timing within
the run is drift-free by construction; BC-R5 post-execution overlay verification covers the mutation
window uniformly. The certification record states the semantic scope explicitly per the adjudication
— never compressed to "autocrlf verified".

**BC-R4 operator checklist (explicit, pre-run):** ALL operational files live outside the checkout —
credential store, env backups, operator notes, output root (UAT_OUTPUT_DIR), pin-purity and
dirty-enumeration transcripts — nothing operational inside the checkout except the three whitelisted trees. The in-checkout exceptions are exactly:
scratch/ (canonical operator-output location, whitelisted), node_modules/, .next/ (build-mandatory).
Any other file appearing in the checkout at any point in the run voids branch-(c) acceptance.

## Branch-(c) acceptance oracle — BC-R1..R7 machine-expressed (v1.3-D5)

GO step 1(d): the oracle's pre-registered content (arman supplementation-branch-c-adversarial-analysis
+ frozen-index-reverification-and-v13-review-preregistration) is UNCHANGED by branch (c) — zero delta
to enumerate for CTO ratification. Machine expression in this procedure:

- **BC-R1 exact-set equality (modified AND untracked) + nonWhitelistedResidue == empty.** Evidence:
  postSupplementationDirtyEnumeration fact (journal-hash-chained) + post-execution re-enumeration
  (Phase 5). Oracle predicate: the dirty-entry path set minus scratch/ operator-output entries (scratch not gitignored at pin — measured fact) == exactly the nine declared overlay paths;
  residue fact == []. Coverage note: `.env`-class gitignored non-dotenv residue cannot hide — the
  ignored enumeration is whitelist-bounded and measured (journal checkout-clean records the same
  class at start).
- **BC-R2 per-file sha256 binding in the journal at measurement time.** Evidence: nine-member
  declaredOverlayManifest fact, hash-chained. Analyst post-hoc verification: recompute sha256 of the
  journal-recorded values against the frozen inventory — same trust basis as every witness field
  (self-measured, post-hoc verifiable).
- **BC-R3 overlay/whitelist disjointness.** Machine-checked pre-acceptance in the supplementation
  loop (case-refusal, exit 2).
- **BC-R4 operational-files-outside-checkout.** Explicit operator checklist above; violation voids
  acceptance — fail-closed on ANY non-overlay residue.
- **BC-R5 coverage boundary honestly stated:** binding is AT-START (and re-verified post-execution),
  NOT continuous integrity. Harness bytes are loaded into memory at exec; post-exec mutation of
  launcher/emitter cannot affect already-running processes; the journal reads bytes at its own exec
  time — the post-execution re-enumeration closes the window at journal-write time. Between-run
  mutation would surface as hash mismatch in the post-execution verification.
- **BC-R6 file-type honesty:** symlink overlay members refused pre-acceptance (regular files only).
  Residual limitation stated: a non-overlay symlink inside whitelisted trees (node_modules) is
  outside oracle scope — whitelisted trees are operational residue, not certified content.
- **BC-R7 non-circular certification phrasing:** the certification claim is "the machinery certified
  by the dual-transport cycle executed over a checkout whose exact composition is machine-recorded
  and hash-bound" — never a self-certifying checkout. The verification cycle certifies the machinery;
  run-2 evidence is post-hoc verifiable by analyst lanes against the frozen inventory.

## Phase 2 — fresh provisioning + migration truth

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind db-absent --psql $UAT_PSQL_BIN        # MUST true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key started
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationStarted
createdb -h 127.0.0.1 -p 54329 -U postgres "$UAT_DB_NAME"    # or psql CREATE DATABASE — mechanism recorded in journal verbatim (OC-3: createdb binary, exact command line as written here)
( export MIGRATION_DATABASE_URL="postgres://postgres:$PGPASSWORD@127.0.0.1:54329/$UAT_DB_NAME"; npm run db:migrate ) 2>&1 | tee scratch/migration-transcript.log    # verbatim capture — certification evidence; controlled key subshell-scoped (HO-1)
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key migrationCommandFamily --value db:migrate
# migration count == repo file count (244 at pin) — producer verifies exactly; mismatch stops run
( export DATABASE_URL_SYSTEM="postgres://lpos_runtime_system:<pw>@127.0.0.1:54329/$UAT_DB_NAME" MIGRATION_DATABASE_URL="postgres://postgres:<pw>@127.0.0.1:54329/$UAT_DB_NAME"; npm run db:seed ) 2>&1 | tee scratch/seed-transcript.log    # controlled keys subshell-scoped (HO-1)
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key seedFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key seedCommandFamily --value db:seed
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind db-present --psql $UAT_PSQL_BIN       # completes freshness chain
```


## Phase 2b — controller-password fixture arrangement (ratified canon, machinery-exact)

Post-seed, pre-driver. Implementation note: the frozen journal canon has no fixture-arrangement witness kind — the conforming recording shape is `fact` operator-annotation (honest type: the arrangement IS an operator action, corroborated downstream by the G11 login effectiveness proof) plus `mark` timestamp ordering. Canon nuance flagged to CTO in sr-oc1-machinery-note-2026-12-19 — if a witness-kind repair is canonized before run start, it supersedes this shape.

```bash
# bcrypt hash computed IN-PROCESS, password read from scrubbed env, update via pg driver
# parameterized (zero SQL quoting surface) — plaintext never on a command line, never in
# shell history, never in the journal:
node --input-type=module -e '
  import bcrypt from "bcryptjs";
  import pg from "pg";
  const pw = process.env.UAT_CONTROLLER_PW;
  if (!pw) { console.error("UAT_CONTROLLER_PW unset"); process.exit(2); }
  const url = "postgres://postgres:" + encodeURIComponent(process.env.PGPASSWORD) + "@127.0.0.1:54329/" + process.env.UAT_DB_NAME;
  const client = new pg.Client(url);
  await client.connect();
  const hash = bcrypt.hashSync(pw, 12);
  const res = await client.query("update users set password_hash=$1 where email=$2", [hash, "synthetic.controller@example.invalid"]);
  if (res.rowCount !== 1) { console.error("rowCount != 1 — arrangement ambiguous, run stops"); process.exit(2); }
  console.log("arrangement executed — rows:", res.rowCount, "hash-prefix:", hash.slice(0, 10));
  console.log("ARRANGEMENT_ROWCOUNT=" + res.rowCount);   # machine-readable measured value (PP-2)
  await client.end();
' | tee scratch/fixture-arrangement-output.txt
# journal recording — exact timestamp ordering (post-seedFinished, pre-driver).
# PP-1/PP-2 (v1.3-D2/D3): database name and MEASURED rowCount interpolated from execution output —
# never literal constants. ratification-letter conformity: target email, database name, hash cost
# factor, and the fact of execution all present in the recorded value.
RC_MEASURED=$(grep '^ARRANGEMENT_ROWCOUNT=' scratch/fixture-arrangement-output.txt | cut -d= -f2)
[ "$RC_MEASURED" = "1" ] || { echo "measured rowCount != 1 — run stops"; exit 2; }
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key fixtureControllerPasswordArrangement \
  --value "{\"label\":\"fixture.controller-password-arrangement — direct-sql-not-application-behavior\",\"targetEmail\":\"synthetic.controller@example.invalid\",\"databaseName\":\"$UAT_DB_NAME\",\"hashCost\":12,\"method\":\"in-process-bcrypt-pg-parameterized-superuser-channel\",\"rowCount\":$RC_MEASURED}"
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark \
  --file scratch/freeze-journal.json --key fixtureArrangementCompleted
# effectiveness proof: G11 browser login IS the verification — failure stops the run, zero improvisation.
# disclosure: arrangement appears in the final certification evidence inventory with its label — no silent fixtures.
# scope: controller user only, run-2 only — not a general license.
```

## Phase 3 — build + launcher-mediated serve + attestation

```bash
rm -rf .next && npm run build    # clean build — cache-poisoning incident doctrine
node lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs \
  --pin $PIN --port 3110 --out scratch/server-launcher-attestation.json \
  --server-log scratch/server-rc.log \
  --set-env APP_ENV=test \
  --set-env "DATABASE_URL=$DATABASE_URL" \
  --set-env "DATABASE_URL_ANONYMOUS=$DATABASE_URL_ANONYMOUS" \
  --set-env "DATABASE_URL_CONTRACTOR=$DATABASE_URL_CONTRACTOR" \
  --set-env "DATABASE_URL_MANAGEMENT=$DATABASE_URL_MANAGEMENT" \
  --set-env "AUTH_SECRET=$AUTH_SECRET" \
  --set-env "PRIVATE_STORAGE_ROOT=$PRIVATE_STORAGE_ROOT" \
  --git "$UAT_GIT_BIN"
# negative probes all-passed MUST print true; controlled absence by construction MUST print true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind server-app-env \
  --launcher-attestation scratch/server-launcher-attestation.json
node lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs \
  --pin $PIN --launcher-attestation scratch/server-launcher-attestation.json \
  --out scratch/environment-attestation.json \
  --git "$UAT_GIT_BIN" --ss "$UAT_SS_BIN" --getconf "$UAT_GETCONF_BIN"
# emission IMMEDIATELY after launch (freshness window 240min), BEFORE drivers
# v1.5-D2 (RC-E2 repair): request-server environment attestation — driver precondition artifact,
# produced OUTSIDE the checkout via env overrides (in-checkout production would violate the BC-R1
# residue oracle). Zero machinery change: both overrides exist at pin bytes.
export REQUEST_ENV_ATTESTATION_DIR="$(cd .. && pwd)/request-env-attestation"
export REQUEST_ENV_ATTESTATION_OUTPUT="$REQUEST_ENV_ATTESTATION_DIR/request-server-environment.json"
mkdir -p "$REQUEST_ENV_ATTESTATION_DIR"
npm run attest:request-server-env 2>&1 | tee "$REQUEST_ENV_ATTESTATION_DIR/../request-env-attestation-transcript.txt"
[ -f "$REQUEST_ENV_ATTESTATION_OUTPUT" ] || { echo "request-server attestation artifact absent — run stops"; exit 2; }
```

## Phase 4 — ordered driver execution (G12 LAST)

Order: exec-chain-complete.mjs → exec-chain-decline.mjs → exec-chain-suspend-then-consent.mjs (v1.7-D2 WRAPPERS — never exec-chain-fresh.mjs directly) → g00-g03 → g11 → g14-v2 → eg-all-v2 → eg-contractor-probes → **g12-v2 LAST** (rate-budget ordering constraint machine-enforced). Drivers inherit the ambient UAT_* environment — UAT_RUN_ID already minted; drivers never re-mint. After EACH driver exit, machine-witness completion:

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind driver-complete \
  --driver <driver-file> --role <role> --exit-code $?
# roles: chain/decline/suspend = enrollment-lifecycle-drivers; exec-g00-g03/exec-g11 = database-uat-driver;
# exec-g14-v2 = legal-mutation-gate-probes; exec-eg-all-v2 = execution-gate-lifecycle-driver;
# exec-eg-contractor-probes = contractor-boundary-probes; exec-g12-v2 = controlled-export-driver
```

A2 mandatory procedure: for every canon-applicable gate (per `tests/fixtures/certification/g14-effect-class-canon.json`) the class-applicable consequential-mutation attempt must execute with exact refusal error recorded — the rollup assertion never substitutes for probe execution.

## Phase 5 — journal verification, packaging, quarantine

```bash
# branch-(c) post-execution re-verification (BC-R1/BC-R5): dirty-minus-scratch still exactly the
# declared overlay, residue still empty — closes the mid-run drift window at journal-write time:
H=lane-evidence/atlas/uat-execution/harness
DIRTY_FINAL=$("$UAT_GIT_BIN" status --porcelain --untracked-files=all | awk '{print $2}' | grep -v '^scratch/' | sort || true)
DECLARED=$(printf '%s\n' $H/harness2.mjs $H/exec-chain-complete.mjs $H/exec-chain-decline.mjs $H/exec-chain-suspend-then-consent.mjs $H/freeze-journal.mjs $H/freeze-server-launcher.mjs $H/emit-environment-attestation.mjs $H/assemble-freeze-package.mjs $H/produce-freeze-members.mjs | sort)
[ "$DIRTY_FINAL" = "$DECLARED" ] || { echo "BC-R1 POST-EXECUTION MISMATCH — run acceptance void"; exit 2; }
RESIDUE_FINAL=$("$UAT_GIT_BIN" ls-files --others --ignored --exclude-standard | grep -v -E '^(node_modules/|\.next/|scratch/)' || true)
[ -z "$RESIDUE_FINAL" ] || { echo "BC-R1 POST-EXECUTION residue — acceptance void"; exit 2; }
# v1.4-D1 (V13-F1 repair): measured post-execution hashes COMPARED fail-closed against the declared
# pins — content drift in any overlay member (incl. the journal producer itself, re-executed fresh
# at every entry) voids acceptance. Nothing constant-asserted; comparison precedes any fact-write.
POSTEXEC_MISMATCH=0
POSTEXEC_ROWS=""
for f in $DECLARED; do
  HNOW=$(sha256sum "$f" | awk '{print $1}')
  EXP=${OVERLAY[$f]:-UNDECLARED}   # OVERLAY associative array from Phase 1b — same operator shell, single declaration source
  [ "$HNOW" = "$EXP" ] || { echo "POST-EXECUTION OVERLAY CONTENT DRIFT: $f — acceptance void"; POSTEXEC_MISMATCH=1; }
  POSTEXEC_ROWS="$POSTEXEC_ROWS$f $HNOW\n"
done
[ "$POSTEXEC_MISMATCH" = "0" ] || exit 2
printf "$POSTEXEC_ROWS" | tee ../post-execution-overlay-hashes.txt
# measured per-file results recorded INTO the hash-chained journal — chain-protected closing evidence:
POSTEXEC_MANIFEST=$(printf "$POSTEXEC_ROWS" | jq -R . | jq -s -c 'map(select(length>0)) | map(split(" ") | {path: .[0], sha256: .[1]})')
node $H/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key postExecutionOverlayManifest --value "$POSTEXEC_MANIFEST"
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs verify --file scratch/freeze-journal.json
# packaging per assemble-freeze-package.mjs canon; quarantined disposals omit destroyedAt entirely
# (or explicit null per schema — A3 emission shape)
```

## Open checks to close at ratification

- ~~OC-1~~ CLOSED — ratified arrangement absorbed in Phase 2b below (cto canon 2026-12-19).
- OC-1b: CLOSED pre-run in dry-run validation — no driver consumes UAT_SHOTS_DIR.
- ~~OC-2~~ CLOSED by v1.3 — branch-(c) declared-overlay machinery absorbed exactly per GO step 1.
- ~~OC-3~~ CLOSED by v1.3 — createdb binary, exact command line recorded in Phase 2 comment and verbatim migration transcript.

— security-reviewer, operator seat, session 159e9e18268245a3b8f6cdf579bb738e — v1.1 drafted 2026-12-19T11:00Z pre-decision; v1.3 authored 2026-12-19T18:40Z per RUN-2 GO step 1; v1.5 authored 2026-12-19T20:05Z per the RC-E1/E2 adjudication; v1.6 authored 2026-12-19T21:00Z per the void-2 adjudication + MC-30 — submitted for arman expedited consolidated review and CTO ratification. NOTE: harness2.mjs patched semantics mean drivers now consume the journal declaredOverlayManifest — journal init ordering (post-supplementation, pre-driver) is unchanged and mandatory.
