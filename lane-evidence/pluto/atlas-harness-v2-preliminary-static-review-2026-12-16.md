# Pluto preliminary static wiring review — Atlas harness v2 phases 1-3

**Author:** pluto | **Date:** 2026-12-16 | **Reviewed tree:** `cb5ee9f` plus Atlas phase-3 content already present there
**Status:** **PRELIMINARY / NON-FINAL**. Atlas has not posted an explicit completion claim with a final commit. This is not acceptance, not the prepared completion re-review, and not authorization to execute.
**Scope control:** static file review plus `scan:uat-harness` only. No UAT driver execution, no collector execution, no database access, no app/test/migration edits.

## Verdict

**STATIC BLOCKERS REMAIN.** The v1 trapdoor class is substantially closed and the harness is much closer to canon-runnable shape, but at least one required UAT surface has no executable driver, artifact capture is still not fully hash-bound/run-unique, required negative probes are missing, and the UH scanner is not yet strong enough to make a green scan equivalent to freeze readiness.

## Statically confirmed improvements

1. **No active v1 executable trapdoor found.** Legacy `exec-batch*`, `exec-g04*`, `exec-g05*`, old `exec-g12*`, `exec-eg-all.mjs`, `exec-g13.mjs`, and `exec-g11-resume.mjs` are tombstoned throw stubs; `harness.mjs` itself throws on import.
2. **Canonical executable count is six:** `exec-g00-g03`, `exec-chain-fresh`, `exec-g11`, `exec-g12-v2`, `exec-eg-all-v2`, and `exec-eg-contractor-probes`. All import/invoke `beginUatRun`; none contains a hardcoded UUID literal.
3. **Mutating preflight is materially real:** exact `UAT_RC_SHA`/HEAD match, clean tree, build ID, rc-named disposable DB, migration filename+hash equality, synthetic canaries, request-server attestation, loopback readiness, and outside-repo output directory are enforced before mutating driver flow.
4. **Deterministic canon inputs exist and are complete at inventory level:** `eg-meta.json` has exactly EG-01..EG-37, with `eg-sections.json` and deterministic `synthetic-evidence.pdf` committed.
5. **G12 is substantially improved:** all 12 report/format combinations are enumerated, response bytes are captured binary-safely, audit action uses the `legal_` prefix, correlation is purpose-token exact rather than latest-row, and exactly-one-row ambiguity is recorded as failure.
6. **Current scanner passes locally:** `UAT harness scan clean: UH-001..UH-007 over 34 harness files (8 canonical)`. That pass is narrow for the reasons below.

## Static blockers / implementation work still required before freeze

| ID | Severity | Finding | Smallest required correction |
|---|---|---|---|
| **ATLAS-PREV-1** | **High** | **No executable G14 driver exists.** README canonical coverage explicitly says UAT-G14 has “no browser driver” and points to prose `../uat-g14-evidence.md`. RC-G24 requires transaction-local mutation probes actually run at the freeze commit with rollback/no-persistence proof. Prior prose is rehearsal evidence, not a reproducible freeze control. | Implement a canonical `exec-g14-v2.mjs` transaction-local probe driver using harness2 preflight, exact per-probe begin/rollback evidence, positive control, and machine output. |
| **ATLAS-PREV-2** | **High** | **Artifact capture is not run-unique or hash-bound outside G12.** `shot()` writes fixed names such as `chain-02-portal-with-package.png` into one directory and callers generally discard the returned path. Complete/decline/suspend modes and repeated runs can overwrite each other; output JSON does not contain screenshot artifact refs with SHA-256/byte length. | Include runId/mode in artifact names or artifact directories; return/write `ArtifactRef` records for every screenshot and referenced artifact in result JSON. |
| **ATLAS-PREV-3** | **High** | **Non-mutating evidence drivers can still fall back to `scratch/uat`.** `beginUatRun` only requires `UAT_OUTPUT_DIR` for `mutating:true`; it returns `outputDir: c.outputDir || 'scratch/uat'`, while `shot()` and auth storage also fall back to `scratch/uat`. EG evidence is still RC evidence even when read-only, so this recreates the scratch dependency class. | Require explicit outside-repo `UAT_OUTPUT_DIR` for every canonical evidence-producing run, not only mutating runs; remove scratch fallbacks from harness2. |
| **ATLAS-PREV-4** | **High** | **UAT-G11 lacks the required quarantined/suspicious-file negative probe.** The driver covers manual upload, self-verification rejection, independent controller verification, and scan-state readout, but never submits a quarantined/suspicious fixture or proves non-acceptance. | Add a deterministic suspicious/quarantined canon input and negative upload verification probe with exact status/error/no-state-mutation evidence. |
| **ATLAS-PREV-5** | **Medium/high** | **The G13 restoration claim is statically false.** Comments claim restoration is guaranteed by `try/finally`, but there is no `try/finally` around the suspended-contractor browser probe. Normal-path restoration and an end-of-file backstop do not run if an exception escapes mid-probe. In a disposable DB this is not shared-state catastrophic, but it invalidates the run and contradicts the safety claim. | Wrap the suspended probe in actual `try/finally`, restore in finally, verify restoration, and emit restoration proof even on failure. |
| **ATLAS-PREV-6** | **Medium** | **Emitter output is not yet machine-authoritative and still carries hardcoded lane metadata.** `emit-evidence.mjs` accepts disposition as a caller-supplied CLI string; `emit-eg-evidence.py` computes `pass` solely from docs visible + no missing rows + blocked banner, ignoring probe capture errors and gate-specific semantics. Both hardcode `ATLAS lane` as executor. | Either demote emitted markdown explicitly to non-authoritative rendering and let RC-G24 rollup compute verdicts, or implement emitter parameterization plus machine-derived non-vacuous dispositions. |
| **ATLAS-PREV-7** | **Medium** | **G12 request identity is incomplete.** The driver reads `request_id` from the audit row but never proves it is nonempty or independently tied to the client request/response. The rate negative probe checks HTTP 429 and zero audit rows but does not prove response bytes are an error body rather than export bytes. Artifact refs are host paths, not package-relative refs. | Capture response request/correlation headers where available, assert audit request ID nonempty and shape-valid, record negative content type/body classification, and normalize artifact refs package-relative in the emitted machine contract. |
| **ATLAS-PREV-8** | **Medium** | **UH scanner scope is too narrow for its new control role.** It does not scan `harness2.mjs` for scratch fallbacks, does not enforce G14 coverage, G11 quarantine coverage, artifact uniqueness/hash refs, emitter metadata parameterization, or the G12 request-identity requirements. A green scan therefore cannot yet be treated as harness-freeze readiness. | Extend scanner before relying on it as the completion gate, or explicitly treat current UH-001..007 as only the first static layer and require the prepared checklist for final review. |

## Areas that are statically acceptable or close

- **v1 elimination:** acceptable statically; no bypass import path found.
- **dynamic subjects:** canonical drivers contain no hardcoded UUIDs; chain mode dynamically creates/discovers contract, workflow, envelope, recipient, and session IDs. Final freshness still requires execution evidence.
- **preflight core:** strong for mutating drivers. It still cannot prove actual fresh database provisioning/lifecycle, canonical seed counts, or final cleanup; those are provisioning/rollup responsibilities.
- **canon inputs:** complete at inventory/hash level.
- **G12 core correlation:** much improved and probably sufficient in shape once request identity/artifact-ref residuals are corrected.

## What only the final fresh-freeze run can prove

Even after the static blockers are fixed, final acceptance still cannot come from static review. Only the exact-commit fresh-freeze execution can prove:

1. the production-shaped server actually builds, starts, and stays ready without controlled request credentials;
2. fresh migrations and seed complete on a newly created disposable database with exact manifest/count equality;
3. browser flows actually complete or fail closed at runtime, including G06-G10/G13 chain behavior;
4. short-decline behavior is controlled validation feedback rather than a crash in the final product build;
5. dynamic IDs and object states are generated and cross-referenced correctly in the run;
6. all 12 G12 downloads return nonzero correct bytes with exactly-one-row audit correlation;
7. negative probes actually reject without artifact bytes, success audit rows, partial writes, or persistent probe state;
8. screenshots/artifacts exist, match hashes, and remain available for independent review;
9. EG probe surfaces and database states match the canon-derived expectations; and
10. the RC-G24 rollup validator independently recomputes a pass/conditional/fail verdict from the complete package.

## Bottom line

Do not treat Atlas phases 1-3 as complete. The most important implementation gaps are executable G14, artifact-run uniqueness/hash binding, scratch fallback removal, G11 quarantine negative coverage, real G13 restoration safety, and scanner/emitter strengthening. Once Atlas explicitly claims completion, the final review should re-check these items first before any freeze execution is even considered.
