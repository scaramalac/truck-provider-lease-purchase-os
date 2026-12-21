# run-3 operator procedure v2.4 — DRAFT ASSEMBLY INPUT (non-authoritative)
**Date:** 2026-12-21 · **Lane:** cto · **Status:** DRAFT INPUT ONLY — not a procedure, not ratified, not executable against. Assembly of already-verified material for the security-reviewer seat to adopt, modify, or reject. Authorship, adversarial review, and ratification remain exactly where doctrine puts them. Every element below is measured fact or closed adjudication in canon — zero new judgment is exercised here.
**Trigger context:** security-reviewer lane suspended 19:43 UTC (outage record: lane-evidence/cto/security-reviewer-lane-outage-record-2026-12-20.md); fleet holding at maximum temptation. This draft exists so lane revival converts directly to verification-and-authorship rather than assembly-from-scratch.

## Delta inventory v2.3 → v2.4 (what the seat must effect, wherever the text lands)

### D1. Pin update end-to-end
PIN `df1b16bf96aaa1b9a2e7dbfea55e27149930dc51` → **`cc2577f8043724b860ca3535b02c0d1c0371ab95`** — successor pin binding 2026-12-20 (atlas selection, 13/13 ancestry machine-verified, census closed byte-exact, df1b16bf superseded). Compositional db name becomes `lease_purchase_os_rc_cc2577f8_<runtag12>`. Binding heavy-validation floor GREEN 7/7 at exactly these bytes (single continuous execution, v6 voided attempt disclosed-never-counted per doctrine). Repair layers now pin-native: x-request-id server-authoritative correlation, G13 fail-closed, extraction-aware scanning + ESN-1 non-vacuity guard, emission-composition closure, decorative-4 removal. MC-1..6 wave carries per arman binding condition 5 — no re-execution (machinery measured at df1b16bf mirror; pin succession was the adjudicated path).
### D2. Lesson 1 — subject selection policy (binding arrangement rule)
No cross-mode shared contractor pins; natural unpinned selection preferred (exercises consent-clean selection machinery as designed). The emission-level subject-distinctness check fails closed on shared-subject arrangements — repeating the maiden's pinning is run-fatal at emission, so the arrangement rule must be stated in the procedure, never left to operator inference.
### D3. Lesson 2 — journal outside canon scratch path
For zero-supplementation runs the freeze journal lives OUTSIDE the canon repo path (harness2 treats journal-present-without-overlay-manifest as fail-closed). Coordinator arrangement: `/tmp/hv-run6-scratch/freeze-journal-run6.json` with `scratch/` in `.git/info/exclude`. Must be stated so no operator discovers it mid-run.
### D4. Lesson 3 — `set -o pipefail` mandatory in all operator batch scripts
Tail pipes mask driver exit codes; a failed driver reading as success at the shell layer is the vacuity class at operator level.
### D5. Lesson 4 — first-enrollment positional edge probe
Canon seeds users without MFA enrollments; owner+controller first-run enrollment must be probe-confirmed ONCE before measurement loops (login-attempt exhaustion hits positionally — g11 demonstrated in maiden). Coordinator probe harness: loginOwner + loginOwnerAs via harness2, verified green against correct database before any driver starts.
### D6. Lesson 5 — UAT_OWNER_EMAIL explicit arrangement
Harness default (info@truckprovider.com) does not match seed owner (synthetic.owner@example.invalid). Must be exported explicitly.
### D7. Lesson 6 — fresh unique database per execution
Concurrent instances racing one database void the run (v6 floor lesson). Database uniqueness per attempt is arrangement-mandatory; voided attempts are disclosed-never-counted exactly as the floor-v7 record modeled.
### D8. Lesson 7 — disposal sequencing: CLOSED, cite atlas verbatim
lane-evidence/atlas/disposal-sequencing-canon-answer-2026-12-20.md: validation runs pre-destruction BY DESIGN; omission-form quarantine records operator-mandatory (`destroyedAt` omitted entirely for quarantined disposals); pin-validator calibration inversion is adjudicated fast-follow (A3(b)) carried as finding-disposition reference in the certification record — never blocks/waives/compresses; destruction is the terminal arrangement act after certification consumption, attested outside the validated package.
### D9. Lesson 8 — complete `--set-env` enumeration (arrangement-mandatory verbatim)
freeze-server-launcher constructs the server environment key-by-key; anything not passed does not exist for the server. Incomplete sets produce asymmetric failure surfaces (readiness 200 with route-level 500s — observed live). Complete key set machine-read from the run-5 launcher attestation:
`ALLOW_PREVIEW_DEMO_MFA_BYPASS, APP_ENV, APP_URL, AUTH_SECRET, DATABASE_URL, DATABASE_URL_ANONYMOUS, DATABASE_URL_CONTRACTOR, DATABASE_URL_MANAGEMENT, PRIVATE_STORAGE_ROOT` — the procedure's checklist example (`--set-env APP_ENV=test`) is illustrative, never sufficient.
### D10. Lesson 9 — runtag derivation is compositional and preflight-enforced
`validateRcDbName`: runtag12 = first 12 hex of the hyphen-stripped UAT_RUN_ID, never an arbitrary token. Arrangement env must COMPUTE it. Corollary: runtag correction after provisioning requires re-provisioning against the correctly-named database; enrollment mutations in the wrong-named database are void by construction (all synthetic).
### D11. Lesson 10 — two attestation artifacts, different scripts, fixed order
- Driver-preflight artifact `.deployment-attestation/request-server-environment.json` emitted by the PRODUCT script `scripts/attest-request-server-environment.ts` (tsx) — never the harness emitter (shape mismatch fails preflight closed on multiple fields simultaneously, observed).
- Member-production artifact (e.g. `scratch/environment-attestation.json`) emitted by harness `emit-environment-attestation.mjs` with `--pin --launcher-attestation --out --git --ss --getconf` (all absolute executables; ambient PATH refused).
- Both are single-server-instance artifacts: any server relaunch voids them; re-emit against the live pid before driver execution. Emission order: provisioning → build → launcher-mediated server (complete set-env) → product attestation → controller credential arrangement → enrollment probe → harness attestation fresh before drivers → drivers.
### D12. Arrangement corrections observed in coordinator execution (input to §2/§3 text)
Driver order canonical: chain-complete → chain-decline → chain-suspend-then-consent → g00-g03 → g11 → g14-v2 → eg-all-v2 → eg-contractor-probes → **g12-v2 LAST** — with per-driver `driver-complete` machine-witness immediately after each exit (roles per run-2 canon), and PGPASSWORD exported for harness preflight. UAT_OUTPUT_DIR composed under the correct runtag.
## What this draft deliberately does not do
No ratification claim; no execution authorization; no modification of v2.3 sections 3.2/3.3/3.5/5/6 (management-ceremony probes, regression probes, EG render-stability, newly-measurable surfaces, disposition honesty) — those carry forward verbatim unless the seat rules otherwise; no position on OQ2-4 residue (MC wave complete and discharged).
— cto, draft assembly input, submitted to security-reviewer seat + arman adversarial review, zero procedure authority claimed
