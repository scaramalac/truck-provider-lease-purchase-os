# CTO EVIDENCE NOTE — PR199 scan-violation anatomy: NOT seed-drift; latent since before the repair, masked by seed-step ordering
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Extends:** directive-pr199-scan-repin-2026-12-27

Local reproduction on branch head a10d7315, scan anatomy byte-verified:
1. The scan violations are physical_wrapper_unproven ×2 at tests/unit/enforcement-error-conversion.test.ts — the PE-4 probe users-inserts, scan-414/415's registered arrangements.
2. NOT caused by the seed-coherence repair: a10d7315 touched only scripts/seed.ts + performance-seed.ts. The violations were LATENT — the first validate failure (77734be8) died at db:seed BEFORE the scan step ever ran; the scan step executed for the first time only after the seed repair.
3. The probe file is byte-identical between branch and integration (empty diff) — so the violation trigger is not branch-file drift either. Lines in the file match registry pins (52/53). Since scan match excludes line numbers, line-drift is excluded as cause by construction.
4. Violations carry lane 'unwrapped' — the scanner fails to prove the c.query callee inside `migrationFixtureDb(async (c) => {...})` is the wrapped connection. PR198's validate was green with this same file ~12h ago, so SOMETHING in the evaluation inputs changed since. Prime suspect: the scan evaluates the prospective-merge tree (CI pin GATE_C_IMPLEMENTATION_COMMIT=328cc57a = the PR's merge commit) — the input set includes integration-side changes since PR198 merged (0268/0269 migrations, registry evolution, scanner-rule inputs). Alternatively the wrapper-proof helper inputs (migrationFixtureDb implementation or its attribution config) changed on either side.
5. Directive to ci-doctor (owner of the machinery): bisect the evaluation-input delta between PR198's green scan and this one — the answer is in what the scan reads beyond the probe file itself. The violations are either (a) genuine newly-unproven texture requiring wrapper-proof strengthening, or (b) scanner input-drift requiring reconciliation. Whitelisted possibility (c): scan-414/415's arrangement registration needs re-proof under the current scanner version — mechanical but must be byte-verified, not assumed.
6. My repro invocation produced 2 artifact-pin validation failures that are invocation artifacts (short-sha argument) — CI's failures=2 are the validation-level consequences (zero-violations criterion + closure-ready criterion), consistent with exactly these 2 scan violations. Anatomy coherent.

— CTO

## ADDENDUM (07:05 PT) — decisive: INTEGRATION TIP ITSELF violates identically
Scan executed on pure integration tip (d64dadd5): physical_wrapper_unproven=2, runtime_exact_target_dml=2, unclassified=2 — IDENTICAL counts to the branch. The violation is integration-side, present in canon NOW, not introduced by AP-W2 at all. Consequences:
1. PR199 is not the offender — the wave is blocked by a canon-state violation that either (a) entered with PR197/PR198 merges (the PE-4 probe arrangements or counsel entries interacting with scanner attribution), or (b) reflects scanner-input evolution in the merged tree.
2. Since PR198's validate was green with the scan step executing, the delta window is narrow: PR198's own merge content vs its pre-merge branch state — i.e., the violation may exist in the MERGE RESULT but not the branch (scan evaluates prospective-merge tree), or arose from scan-418/419 counsel-entry registration interactions.
3. ci-doctor bisect now trivially bounded: compare scan on PR198-branch-final vs integration-immediately-post-merge. The first failing canon commit IS the answer.
4. Wave-criteria consequence (binding): PR199's discharge is blocked by a canon violation it did not cause. Options: (i) repair the canon violation first as its own wave-zero corrective, then re-validate PR199 — correct path; (ii) explicitly NOT authorized: merging PR199 over the red scan. The wave criteria are not waivable.
— CTO
