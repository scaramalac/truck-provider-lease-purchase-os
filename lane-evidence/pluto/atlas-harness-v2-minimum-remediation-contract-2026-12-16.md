# Pluto Atlas harness-v2 minimum remediation contract

**Author:** pluto | **Date:** 2026-12-16 | **Source review:** `83d311e`
**Status:** implementation contract only — no driver execution, no database access, no code implementation.
**Audience:** Atlas implementation lane / CTO routing. This is the minimum unambiguous shape required before a final harness completion review. It does not replace the final fresh-freeze execution review.

## Priority order

Implement in this order:

1. **R1 output isolation and artifact identity** — affects every driver and scanner.
2. **R2 executable G14 driver** — closes the missing mandatory mutation-proof surface.
3. **R3 G13 restoration correctness** — prevents invalid/disputed chain runs.
4. **R4 G11 quarantine negative control** — closes the scan/quarantine failure-condition gap.
5. **R5 G12 identity and negative-response exactness** — tightens mandatory export evidence.
6. **R6 emitter/result contract correction** — makes machine output suitable for RC-G24 rollup.
7. **R7 scanner ratchet extension** — mechanizes the above so completion is not prose-only.

Items R1-R7 are **pre-freeze implementation mandatory** unless CTO explicitly narrows the UAT scope. Runtime truth still remains freeze-time-evidence-only; see final section.

## R1 — output isolation and run-unique hash-bound artifacts

**Blocking preliminary finding:** ATLAS-PREV-2, ATLAS-PREV-3.

**Exact files:**
- `lane-evidence/atlas/uat-execution/harness/harness2.mjs`
- every canonical `exec-*.mjs` driver that calls `shot()` or writes output files
- `lane-evidence/atlas/uat-execution/harness/README.md`
- `scripts/uat-harness-scan.ts`

**Smallest acceptable implementation shape:**
1. `beginUatRun()` must require `UAT_OUTPUT_DIR` for **every** canonical run, mutating or non-mutating.
2. Remove every fallback to `scratch/uat` from `harness2.mjs` (`outputDir`, `shot()`, storage state, result writing).
3. Create a run-scoped directory exactly once, for example `<UAT_OUTPUT_DIR>/<runId>/`, and return it in the run object.
4. `shot()` must produce a unique path containing the driver runId and requested artifact name, and return a package-relative artifact path.
5. Every result JSON that mentions a screenshot must include an artifact object with at least: `artifactPath` package-relative, `sha256`, `byteLength`, `kind: 'screenshot'`, and producing driver/gate.
6. Files outside the package may remain execution-local inputs, but rollup-consumed artifact references must not be raw host paths.

**Required positive control:** static fixture or scanner test showing a valid driver result passes only when artifact refs are unique, package-relative, hash/byte bound, and outside-repo output is explicitly configured.

**Required negative control:** scanner/test fixture must fail when `scratch/uat` appears in canonical harness runtime paths, when two screenshots share a destination within a run, or when an artifact reference lacks SHA-256/byte length.

**Classification:** pre-freeze implementation mandatory. Final existence/readability of artifacts is freeze-time evidence.

## R2 — executable G14 driver

**Blocking preliminary finding:** ATLAS-PREV-1.

**Exact files:**
- new `lane-evidence/atlas/uat-execution/harness/exec-g14-v2.mjs`
- `lane-evidence/atlas/uat-execution/harness/README.md`
- `scripts/uat-harness-scan.ts`

**Smallest acceptable implementation shape:**
1. Implement one canonical transaction-local SQL driver named `exec-g14-v2.mjs` using `beginUatRun({ name:'exec-g14-v2', mutating:true })`.
2. Cover the same G14 probes currently described only in prose, without relying on prior `uat-g14-evidence.md` as authority.
3. For each probe, emit structured machine output containing probe ID, SQL object/type, attempted operation, expected rejection/rollback semantics, observed error or success, transaction-state proof, and post-rollback absence proof.
4. End with an explicit machine `pass`/`fail`/`inconclusive` field computed by the driver, not prose-only.
5. Add the driver to the scanner canonical driver list and README coverage table. UAT-G14 must no longer say `n/a` or “no browser driver”.

**Required positive control:** scanner/static test recognizes exactly one canonical G14 executable driver and requires it to use harness2 preflight before SQL.

**Required negative control:** scanner/test fixture fails if G14 is only documented in markdown, if probe output lacks rollback proof, or if the driver can run without mutating preflight.

**Classification:** pre-freeze implementation mandatory. Actual rollback behavior in the production-shaped server/DB is freeze-time evidence.

## R3 — G13 restoration correctness

**Blocking preliminary finding:** ATLAS-PREV-5.

**Exact file:**
- `lane-evidence/atlas/uat-execution/harness/exec-chain-fresh.mjs`

**Smallest acceptable implementation shape:**
1. Wrap the suspension/restoration probe region in a real `try/finally`.
2. Move or duplicate contractor restoration into `finally`, with restoration errors captured separately rather than silently replacing probe errors.
3. Emit structured `suspensionProbe.restored: true|false`, restoration SQL/object evidence, and `restorationError` when present.
4. If restoration fails, overall run disposition must be `inconclusive` or `fail`, never `pass`.

**Required positive control:** static test or scanner fixture proves the mutation/probe block is lexically enclosed in `try/finally` and machine output contains restoration evidence.

**Required negative control:** scanner/test fixture fails if restoration occurs only on the normal path or only in an end-of-file backstop unreachable after exceptions.

**Classification:** pre-freeze implementation mandatory. Actual exception-path behavior in a live browser/DB run is freeze-time evidence.

## R4 — G11 quarantine negative control

**Blocking preliminary finding:** ATLAS-PREV-4.

**Exact files:**
- `lane-evidence/atlas/uat-execution/harness/exec-g11.mjs`
- optional small canon fixture under `lane-evidence/atlas/uat-execution/canon/`
- `scripts/uat-harness-scan.ts`

**Smallest acceptable implementation shape:**
1. Add a deterministic synthetic PDF fixture whose bytes begin `%PDF-` and contain `/OpenAction` or `/JavaScript`, causing the local scanner heuristic to classify it `suspicious`.
2. Exercise the manual upload path with that fixture using the same dynamic workflow selection rules as the clean upload.
3. The harness must record, at minimum: document object SHA-256, `malware_scan_status='suspicious'` or stronger, non-null `quarantined_at`, scan-event row with evidence reference, and audit/event evidence where applicable.
4. Negative acceptance criteria must be exact: the suspicious document must not satisfy clean evidence requirements, must not become downloadable, and must not produce verified execution evidence. A quarantined object may exist as evidence intake; existence alone is not failure.
5. Include a download or evidence-use negative probe if the surface permits it, recording exact HTTP/status or SQL rejection.

**Required positive control:** clean canon upload remains the positive control and must produce `clean` scan evidence exactly as before.

**Required negative control:** fixture/test fails if no suspicious/quarantined upload is exercised, if scan status is accepted as clean, or if download/evidence-use rejection is not captured.

**Classification:** pre-freeze implementation mandatory. Whether the product actually quarantines/rejects at runtime is freeze-time evidence; if runtime behavior violates the expected boundary, the harness should report a product defect rather than hide it.

## R5 — G12 identity and negative-response exactness

**Blocking preliminary finding:** ATLAS-PREV-7.

**Exact files:**
- `lane-evidence/atlas/uat-execution/harness/exec-g12-v2.mjs`
- `lane-evidence/atlas/uat-execution/harness/README.md` only if output contract documentation changes

**Smallest acceptable implementation shape:**
1. Assert every correlated audit row has nonempty `request_id` with expected UUID/identifier shape, not merely select it.
2. Capture response correlation headers if the app exposes any; if none exist, explicitly record `responseCorrelation: 'not_exposed'` rather than omitting the limitation.
3. For unauthenticated and rate-limited negatives, record status, content type, byte length, SHA-256 of the negative body if any, and boolean `looksLikeExportArtifact:false` based on content type/magic bytes.
4. Assert zero success audit rows for negative purpose tokens exactly as now, and additionally assert no positive artifact file is created for those negative probes.
5. Normalize `artifactRecord.artifactPath` to package-relative form in machine output.

**Required positive control:** positive 12/12 export run still binds bytes/hash/audit purpose/request identity.

**Required negative control:** fixture/test fails if `request_id` can be null/empty, if a negative response can be artifact-shaped without failing, or if output artifact paths are absolute host paths.

**Classification:** pre-freeze implementation mandatory. Live exact correlation and negative behavior are freeze-time evidence.

## R6 — emitter/result machine contract

**Blocking preliminary finding:** ATLAS-PREV-6.

**Exact files:**
- `lane-evidence/atlas/uat-execution/harness/emit-evidence.mjs`
- `lane-evidence/atlas/uat-execution/harness/emit-eg-evidence.py`
- optionally `lane-evidence/atlas/uat-execution/harness/README.md`

**Smallest acceptable implementation shape, choose one of two explicit modes:**

**Preferred mode A — emitters are render-only:**
1. Remove or ignore caller-supplied disposition as authority.
2. Mark emitted markdown `authority: render_only` and machine JSON as authoritative.
3. Parameterize executor/lane metadata instead of hardcoding ATLAS lane.

**Acceptable mode B — emitters compute verdicts:**
1. Compute disposition only from structured driver result fields, never from CLI text.
2. For EG, disposition must include probe capture errors, expected surface visibility, execution-blocked state, document-state expectations, and cross-gate negative conditions, not merely `allVisible && !missing && executionBlockedBanner`.
3. Parameterize executor/lane metadata.
4. Emit a schema-versioned result contract consumable by RC-G24.

**Required positive control:** fixture/test passes only when machine-derived disposition changes correctly with input evidence.

**Required negative control:** fixture/test fails if a probe error can still emit `pass`, if caller CLI text controls verdict authority, or if ATLAS is hardcoded.

**Classification:** pre-freeze implementation mandatory for rollup integration. Whether the frozen output matches real execution is freeze-time evidence.

## R7 — scanner ratchet extension

**Blocking preliminary finding:** ATLAS-PREV-8.

**Exact file:**
- `scripts/uat-harness-scan.ts`
- scanner fixtures/tests wherever the existing scanner tests live, or the smallest equivalent scanner self-test fixture used by CI

**Smallest acceptable implementation shape:**
1. Extend scanning to `harness2.mjs`; it is central executable logic and must not be exempt from scratch/path/hardcoded-credential checks.
2. Add checks for: no `scratch/uat` fallback in any canonical runtime file; executable G14 coverage; G11 suspicious/quarantine probe; artifact uniqueness/hash refs; emitter hardcoding/caller-controlled disposition; G12 request identity/negative artifact classification; G13 lexical `try/finally` restoration.
3. Add positive-control fixtures that pass only for correct shapes.
4. Add non-vacuous negative fixtures or mutation tests proving each new check fails when the protected shape is removed.

**Required positive control:** scanner itself emits check IDs/counts so a green run is not vacuous and CI evidence can show which checks ran.

**Required negative control:** at least one deliberately malformed fixture per new rule exits nonzero in scanner tests or a documented scanner self-test.

**Classification:** pre-freeze implementation mandatory if the scanner is relied on as a control. It does not replace final execution evidence.

## Freeze-time-evidence-only items

Do **not** ask Atlas to prove these by code edits before the freeze run. They can only be proven during the exact fresh-freeze execution:

1. production-shaped server builds, starts, and remains ready at the exact commit;
2. request process actually has no controlled credential environment;
3. fresh empty-database migration plus canonical seed completes exactly;
4. browser flows and chain transitions behave correctly in the real UI;
5. dynamic IDs, hashes, and object states are generated and correlated in the actual run;
6. short-decline input returns controlled validation feedback rather than crashing the built app;
7. all G12 export downloads return correct bytes/content types and exact audit rows;
8. unauthenticated/rate/scope negatives actually reject without artifact bytes or success audit rows;
9. G14 rollback/no-persistence behavior holds in the fresh database;
10. screenshots and artifacts exist, match their hashes, and remain independently reviewable; and
11. RC-G24 independently recomputes the final verdict from the complete artifact package.

## Non-goals / boundaries

- No application behavior should be changed merely to make the harness pass. If a freeze run exposes application non-conformance, report it as a product defect.
- Prior prose evidence remains rehearsal/forensic evidence only; it cannot substitute for executable freeze-time controls.
- The final completion review still requires Atlas’s explicit completion claim and exact final commit.
