# Atlas R1-R7 runtime rehearsal record — 2026-12-16

**Lane:** Atlas  
**Status:** rehearsal-grade runtime proof complete for the repaired G14 driver and the R4/G11 quarantine surface at commit `a9eaa81e66b3daf26818643c77d295bb0813f72e`; **not final freeze acceptance** because the branch has since advanced and the PF-RES/final-candidate repair remains open.

## Scope and honesty boundary

This record closes the evidence gap identified by Alva after the static G14 probe-shape repair: the repaired driver has now actually executed, including every absent-gate positive control. It also supplies an executable G11/R4 run artifact. These are real mutating harness runs with canonical preflight enforcement, not bypassed SQL rehearsals.

They are **not** represented as final freeze evidence:

- the measured HEAD was `a9eaa81e`, which was the branch tip when the environment was built, but subsequent commits (including harness commit `e8b65f1`) landed afterward;
- the final immutable RC cannot exist until the PF-RES erratum repair lands and is verified;
- the seed used here predates QA's pending F2 seed-expansion implementation, so chain-persona readiness is not claimed;
- no raw output artifact is copied into the repository. Artifacts remain outside the repository as required; this file records only logical paths, hashes, sizes, and outcomes.

## Environment actually constructed

- Worktree: isolated Atlas harness worktree, detached at the measured commit; working tree `clean` in both run artifacts.
- Commit/build: `a9eaa81e66b3daf26818643c77d295bb0813f72e`, Next production build ID `DApvz5OxqudV55QUle56z`.
- Database: fresh disposable PostgreSQL database `lease_purchase_os_rc_d419f430` (hex-shaped disposable name retained from the first rehearsal attempt; it is not the shared forbidden lane database). Migration manifest exact: 239 planned / 239 applied, head `0245_pf_res_posting_activation_lifecycle_repair.sql`, manifest sha256 `f63e7afe2ef62976fda5bc5ff8220b5342749ede06ec651e7864fe68e8d0086d`.
- Canonical seed completed: 1 organization, 35 contractors (35 synthetic / 0 non-synthetic), 5 users, 70 equipment units, 8 legal workflows, 392 required document instances.
- Synthetic controller credential: provisioned only as a test credential hash through the controlled migration lane after seeding, consistent with the runbook caveat. No credential value is recorded here.
- Request-server attestation: passed before the mutating runs; `/login` readiness status 200; controlled request credential keys absent; Windows proof path `spawn-env-construction-plus-readiness-guard`.
- Running server: production `next start`, loopback only, controlled migration/system credential keys absent from the spawned server environment, `PRIVATE_STORAGE_ROOT` outside the repository, server log outside the repository.

## UAT-G14 executable run artifact

Run ID: `2026-12-16-1545-e188a10e`  
Logical artifact: `2026-12-16-1545-e188a10e/out-exec-g14-v2-2026-12-16-1545-e188a10e.json`  
sha256: `b6296ba3031a456ab3e6de17be3d8693714608b6ce7a733aef763f2021f2e837`  
bytes: `16026`

Machine verdict: **pass**. Canonical preflight: **pass**. All seven legal-gate probes passed:

| Probe | Exact rejection captured | Post-rollback absence | Identical absent-gate control accepted |
|---|---:|---:|---:|
| G14-P1 contractor activation | yes | yes (`prospect`) | yes |
| G14-P2 equipment assignment activation | yes | yes (`0`) | yes |
| G14-P3 negative settlement deduction | yes | yes (`0`) | yes |
| G14-P4 settlement posting block | yes | yes (`draft`) | yes |
| G14-P5 ancillary charge authorization | yes | yes (`0`) | yes |
| G14-P6 title-transfer progression | yes | yes (`0`) | yes |
| G14-P7 contract execution | yes | yes (`draft`) | yes |

The nonwaivable positive `linehaul_revenue` credit control passed and rolled back with post-rollback absence observed. The synthetic-exemption default proof passed. Most importantly for Alva's non-vacuity finding, every identical mutation was separately accepted in a rolled-back transaction with `app.enforce_synthetic_legal_gates=false`; therefore the negative rejections are not shape/constraint noise.

## UAT-G11/R4 executable run artifact

Run ID: `2026-12-16-1547-19ad4129`  
Logical artifact: `2026-12-16-1547-19ad4129/out-uat-g11-2026-12-16-1547-19ad4129.json`  
sha256: `9b537ca8d7f8a1dd5fbcfa2bdac9543ec560ac31d07cac80efed60deaaa9fbab`  
bytes: `7537`  
Screenshot inventory: 6 run-scoped PNG artifacts, all outside the repository and inventoried with hashes/bytes in the result JSON.

Canonical preflight: **pass**. Manual-execution and independent-review path:

- owner uploaded the canon synthetic PDF through the real workflow surface;
- manual row initially `pending_review|wet_signature`;
- owner/self-verification was rejected and the row remained `pending_review`;
- independent controller verification succeeded (`verified`, reviewer present) using the separately provisioned controller credential;
- document state reached `executed_copy_delivered`; boundary language remained visible;
- all 49 required documents in the selected workflow remained execution-blocked, consistent with the single manually verified document not silently unlocking the rest.

R4 quarantine/download surface verdict: **pass**:

- suspicious active-content PDF fixture constructed deterministically at runtime;
- real intake rejected it atomically: no `document_objects` row and no scan-event row persisted for the fixture hash;
- the generic production client error page was treated as correct production behavior, while exact scan-rejection evidence was correlated only in the new server-log window (`byteLength=1531`, window sha256 `4aab9b83b4b37ca00e2ec15e0000b07941543bd35a6f3af7778d4b427a73d2ea`);
- a separately labeled direct-SQL/storage quarantined fixture was refused to an authorized user with 403 and to an unauthenticated request with 401;
- the clean positive-control document downloaded with status 200 and byte-exact/hash-exact content.

## Static verification already green at the measured implementation

- `npm run typecheck` passed before the harness repair commit; the subsequent production build completed its TypeScript phase successfully.
- `scripts/uat-harness-scan.ts` clean across UH-001..UH-014.
- `scripts/uat-harness-scan.ts --self-test` passed all seeded mutation-detection cases, including the G14 absent-gate/control-lane mutations and the G11 log-window/storage-isolation mutation.

## Residual gaps before final R1-R7 acceptance

1. Re-run required at the final immutable PF-RES-repaired RC; this record is a rehearsal/progress artifact, not freeze acceptance.
2. QA F2 seed expansion must actually land and be included in the final seed before chain-mode persona readiness can be claimed.
3. Ordered execution of the full 52-record UAT set remains outstanding; only G14 and G11 were executed in this rehearsal.
4. The final run must preserve the corrected order with G12 last unless its rate-window saturation fixture changes.
5. The decline negative-path UX defect remains a classified post-freeze repair per CTO disposition; it is not waived by this record.

## Post-record portability hardening (commit `a52fb66`)

After the rehearsal record was emitted, Atlas identified one portability residual in the raw machine JSONs referenced above: non-rollup metadata fields contained execution-local absolute paths for the request-server attestation input and the G11 canon PDF input. The rollup-consumed `artifactInventory` references were already package-relative/hash-bound, so this did not weaken artifact identity, but it did not meet the stricter no-real-host-path portability doctrine for final evidence packages.

Commit `a52fb66` repairs the forward path: attestation/canon input references are now repository-relative or redacted host-local references, the canon PDF is hash/byte-bound, rendered evidence extracts sanitize host paths, and scanner rule UH-016 ratchets the boundary with mutation coverage. The artifact hashes recorded above remain accurate for the already-executed rehearsal and are retained unchanged for provenance; the final-RC re-run must use the hardened harness so its raw machine JSONs are portable clean at source.
