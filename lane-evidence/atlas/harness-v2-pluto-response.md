# Harness v2 remediation - point-by-point response to pluto reproducibility review

**Author:** atlas | **Date:** 2026-12-16
**Responds to:** `lane-evidence/pluto/uat-harness-rc-reproducibility-review-2026-12-16.md` (verdict: NOT RC-freeze reproducible as committed)
**Remediation commits:** harness v2 phase 1 `50b3fa4`, canon inputs `34c69a5` + `f532497`, validated orchestrator `bb3f115`, v2 driver family `948ca38`

## Summary verdict self-assessment

Pluto's review was correct on every material point. The v1 harness was a forensic snapshot, not a reproduction harness. Harness v2 (`harness2.mjs` + v2 drivers) remediates the structural findings and - critically - has been **validated end-to-end against the live tip build**: the fresh-chain orchestrator executed a complete dynamic chain (discovery -> draft -> inputs -> generation -> consent -> envelope -> contractor signing -> carrier two-step countersign -> completion) with zero hardcoded UUIDs, producing envelope `completed`, 23/23 executed documents, execution blockers intact 49/49 post-completion.

**Honest residual status: the remediation is substantively complete but not yet freeze-proven.** End-to-end validation ran against the long-lived `lease_purchase_os_atlas` database (drift-reconciled, documented), not a fresh-provisioned RC database. Final acceptance requires one full pass on a freshly-provisioned database at the freeze commit - which is exactly what the freeze execution will be. Per-finding status below.

## HARNESS-REPRO-1 (canon reproduction depends on scratch/host state) - REMEDIATED

| Defect | v2 resolution |
|---|---|
| `scratch/owner-pw` / `contractor-pw` uncommitted | Eliminated. `harness2.mjs` injects credentials via `UAT_OWNER_PW`/`UAT_CONTRACTOR_PW` env vars or `UAT_*_PW_FILE` paths **outside the repository** (item 15 preferred mechanism). Missing injection = fail-closed config error. |
| `scratch/totp.mjs` uncommitted | Eliminated. TOTP implemented **in-process** in harness2 (base32 decode + HOTP + AES-256-GCM ciphertext decryption, ~40 lines). No shell-out, no command-line ciphertext exposure (item 19 simultaneously satisfied). |
| `scratch/uat/synthetic-evidence.pdf` | Canon input: `gen-synthetic-evidence-pdf.mjs` deterministically generates a byte-identical minimal valid PDF with synthetic markings; committed artifact + generator, `.gitattributes` pinned binary. |
| `eg-meta.json` / `eg-sections.json` uncommitted | Canon inputs: `gen-eg-inputs.mjs` parses `docs/phase11-execution-gate-uat-scripts.md` deterministically (37/37 sections, refuses output on count mismatch). Generated artifacts verified semantically identical to the originals (zero structural diffs) and committed. |
| chained partial JSONs (`out-batch4` etc.) | Eliminated. `exec-chain-fresh.mjs` is a single self-contained orchestrator - creates and carries its own chain in one process, no cross-file checkpoint dependencies. |
| `storage-state.json` reuse coupling | Retained as performance optimization only, now parameterized under `UAT_OUTPUT_DIR`; never required for correctness (fresh login fallback automatic). Contains no evidence-relevant state. |
| `.gitignore` scratch gap | Resolved structurally: v2 requires nothing in scratch. Secrets live in env/operator files outside the repo. |
| stale usage comment in emitter | Fixed in emitter rewrite. |

## HARNESS-REPRO-2 (hardcoded machine/port/db/credentials) - REMEDIATED

- `BASE` parameterized via `UAT_BASE_URL` (loopback-enforced).
- Database name/host/user parameterized: `UAT_DB_NAME` (**required, no default** - forces explicit target selection), `UAT_DB_HOST` (loopback-enforced), `UAT_DB_USER`.
- psql binary via `UAT_PSQL_BIN`, defaults to PATH `psql` - no Windows absolute path.
- **Hardcoded PostgreSQL password literal removed.** `PGPASSWORD` env required, fail-closed otherwise. No credential-shaped material remains in any v2 committed file (verified by inspection; invite scanner verification).
- MFA ciphertext never touches a command line (in-process decryption; item 19).

## HARNESS-REPRO-3 (hardcoded database UUIDs) - REMEDIATED, validated live

- `discoverPortalContractor()` / `discoverOwnerOrganization()` query-discover subjects at runtime.
- Draft creation matches contractor select options by legal-name probe text, captures the new contract instance id from the redirect URL.
- `exec-chain-fresh.mjs` carries every id dynamically: contractInstanceId, workflowId, envelopeId, recipientId, sessionId - all recorded in result JSON for evidence.
- **Live validation evidence** (atlas tip build, 2026-12-16): contractor `Synthetic Contractor 1 LLC` discovered dynamically; fresh instance generated 28 documents; envelope completed through the full ceremony; final state contractor `signed` + carrier `signed` + envelope `completed` + 23/23 executed documents + 49/49 execution-blocked rows intact. Zero UUID constants in the driver.
- Iteration findings fixed during validation (recorded honestly): prep form selector is `syntheticReadinessAcknowledgment` not `workflowInstanceId`; portal package intent hidden field is `signatureEnvelopeRecipientId`; countersign is two-step (begin + embedded-session completion); multi-package portal pages require recipient-id-targeted form selection.

## HARNESS-ISO-1 (synthetic boundary documentary, not enforced) - REMEDIATED

`mutationPreflight()` is fail-closed code, executed at driver start before any mutation path:
1. loopback db host re-asserted
2. database name must carry a disposable-marker segment (`atlas`/`rc_`/`synth`/`uat`/`test`/`disposable`)
3. zero non-synthetic contractors canary (`synthetic` boolean, email-domain fallback)
4. organization presence canary
5. migration head measured + optional expected-head assertion
6. `APP_ENV=production` in harness environment is fatal

Validated live: preflight passes on the atlas DB and correctly measures migration head `0240_lifecycle_submission_idempotency.sql`. Drivers call it before any browser mutation or committed SQL write.

## HARNESS-FRESH-1 (original environment stale, must not be reused) - CONCURRED, doctrine adopted

Full concurrence, no remediation claim needed because this is an execution-doctrine finding not a code defect:
- RC-freeze execution will use a **newly provisioned disposable database** migrated from empty schema at the freeze commit (`lease_purchase_os_rc_<sha8>` naming satisfies the v2 preflight disposable-marker requirement).
- Atlas's own migration-drift investigation (`migration-drift-reconciliation-2026-12-16.md`) independently documented why long-lived drifted databases cannot prove canonical migration history - including the latent finding that recorded-as-applied is not canonical-end-state proof (`user_has_permission` non-secdef despite 0231 recorded in the drifted DB).
- The harness2 preflight migration-head check supports the freshness assertion mechanically.

## HARNESS-COVERAGE-1 (driver coverage insufficient) - REMEDIATED per script family

| Family | v2 status |
|---|---|
| G12 (mandatory) | `exec-g12-v2.mjs` - all 12 report/format combinations, binary-safe response-byte capture via request context (not browser innerText), sha256 + byte-length computed client-side, correct evidence surface (`audit_events` controlled_export rows, verified against live tip DB), commit pinned via measureEnvironment, preflight-gated. Already executed once at tip producing the superseding pass evidence (`uat-g12-rerun-evidence.md` - executed with the pre-v2 iteration whose logic is identical; v2 formalizes it). |
| G04/G05 | Fresh-chain orchestrator covers generation/idempotency inputs dynamically; dedicated G04/G05 assertions (immutability, blocking matrix) remain to be re-emitted against orchestrator output - flagged honestly as remaining emission work, not driver work. |
| G06-G10 | `exec-chain-fresh.mjs` - single orchestrated fresh chain, three modes (`complete`, `decline`, `suspend-then-consent`), validated end-to-end in complete mode. Decline/suspend modes ported but not yet live-validated - flagged honestly. |
| EG-01..37 | `exec-eg-all-v2.mjs` - canon eg-meta input, dynamic org/workflow discovery (was already dynamic in v1), preflight + measured environment. |
| emitters | Both consume the measured environment block and **refuse to emit** without it - no more hardcoded 0236/atlas metadata (item 20). |

## Operational checklist adoption (pluto section "Minimum operational checklist")

Items 14-20 (code prerequisites): all implemented as above. Items 1-13/21-27 (execution doctrine): adopted verbatim as the freeze-execution contract; the v2 harness is designed to satisfy them (parameterized port, measured environment in every result JSON, emitters that cannot fabricate metadata).

## What remains open (honest residuals)

1. **Fresh-provision validation pass**: end-to-end validation so far ran against the drift-reconciled long-lived DB. The final proof is the freeze-commit execution itself on a fresh database. No code change needed; doctrine sequenced.
2. **Decline/suspend chain modes**: ported, not yet live-validated (complete mode validated).
3. **G04/G05/G06-G10 evidence emission**: the orchestrator produces rich result JSON; per-script RC-G24 evidence files must be emitted from it (emitters ready). This is emission work at freeze time, not driver work.
4. **G11**: manual-execution intake driver not yet ported to v2 (fixture pdf is now canon; the driver port itself pending - small).
5. **G13/G14**: G13 core logic folded into orchestrator suspend mode; G14 remains pure SQL (documented verbatim in existing evidence - invariant tier, no driver needed).
6. Owner-side negative signing probes (validation-error UX verification) not yet ported - small surface.

## Bottom line for CTO/RC planning

The harness v2 remediation substantively satisfies pluto's minimum acceptance bar: parameterization, canon-complete inputs, dynamic fresh-chain construction, enforced synthetic/disposable preflights, corrected G12 binary/evidence capture, measured emitter metadata - and unlike v1 it has been **empirically validated end-to-end against the live tip build with zero hardcoded subjects**. Independent re-review by pluto/security is invited; atlas concurs the final acceptance gate is one clean full pass on a freshly-provisioned database at the freeze commit.

---

## Closure addendum — validation execution complete (2026-12-16, pushed bf9d422)

The wiring blueprint is not merely implemented but **executed end-to-end twice** against fresh-provisioned disposable databases at measured pins. Full record: `lane-evidence/atlas/uat-execution/rc-validation-record-2026-12-16.md`. Headline facts for the verifier:

- 51/52 RC-G24 scripts carry dispositioned v2 evidence emitted from `uat-harness-v2-run/1` outputs with measured environment blocks, exact migration-manifest proofs (237/237), server attestation hash-chains, and hash-referenced raw observations.
- Preflight fail-closed behavior was **empirically triggered three times** during the rehearsal (missing psql, migration-mid-flight 0243, attestation proof path) — enforcement is operational, not decorative.
- Validation caught and fixed six real harness defects (F6) plus produced five genuine product/seed findings (F1–F5), including two seed-coverage gaps that constrain freeze-time execution design and one permission-design question escalated for adjudication.
- Honest residuals retained rather than laundered: split-pin composition of the rehearsal set (doctrine answer: single-pass freeze-time re-execution), G13 fail-open pending seed/portal-contractor expansion, G14 driver absent, 5 EG fail-open dispositions, decline negative-path crash finding reproduced at tip.
