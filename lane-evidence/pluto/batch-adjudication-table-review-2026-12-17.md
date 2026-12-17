# Pluto — PAT batch adjudication table independent review (2026-12-17)

Subject: `lane-evidence/pat/batch-adjudication-table-2026-12-17.md` at PAT canon `34ac5db8`, reviewed against integration evidence through `00012f1d`.

## Verdict

**PASS-with-amendments for procedural adjudication; insufficient as the final batch scope until amended.** The 13-commit enumeration is mechanically correct, and the 12 KEEP / 1 SPLIT / 0 full-REVERT procedural classification is defensible. The `59150cb4` SPLIT disposition is correct: preserve the test/registry/probe content and restore the grandfathered artifact bytes. The table nevertheless contains material factual omissions/stale statements that must be corrected before it can serve as the complete batch-preparation input.

## Mechanically verified sound points

1. The enumerated product-surface commits match independent `git log --name-only --reverse 5faea29..d595a03 -- app lib db tests scripts docs/evidence` output.
2. The artifact currently remains mutated at `docs/evidence/gate-c-final-zero-count-scan.json` sha256 `b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c`.
3. The CTO's `dbd82d88` restore target is a content sha256 prefix, not a commit/object id. The full original artifact sha256 is `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, independently reproducible from both `9d7c0390` and `ba2726a9` copies of the file. The batch should pin this full content hash explicitly.
4. PAT's registry/hash-consistency caveat is correct. Restoring the artifact bytes must be reconciled with any registry entry or validator that pins the mutated artifact hash.

## Required amendments

1. **Correct the false IVC re-probe statement.** Row `71f74693` says “R5–R8 reprobe never completed.” Pluto did complete the independent re-probe at canon `13ff81bc`. The accurate statement is: R5–R8 repair intent was substantially verified, but technical residuals **IVC-R9 duplicate artifact identity**, **IVC-R10 exception-safe cleanup**, and **IVC-R11 predictable quarantine identity** remain open. These are not merely watch items; they are required repair inputs to the batch or must be explicitly CTO-deferred.
2. **Distinguish procedural KEEP from certification closure.** Rows for collector/witness/Gate-C machinery may remain KEEP because wholesale revert is not warranted, but KEEP cannot mean certification-complete. Batch scope must carry forward open technical residuals independently of the keep/revert decision.
3. **Update stale scanner status.** The table references scanner v11+ generically; actual state is scanner v12 and v13 independently FAILed off-branch (`fc5fea63`, `70371408`), with v14 expected as a bounded validation-input grammar. No scanner candidate is currently batch-approved.
4. **Update stale disbursement watch status if used forward.** Viktor's independent live-fire reproduction subsequently closed the separation gap per coordinator stream at 09:30 UTC. This does not alter artifact-split disposition.
5. **Preserve exact artifact provenance in batch instructions.** State “restore file content whose sha256 is `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` (available at `9d7c0390`/`ba2726a9`)” rather than relying on an ambiguous short prefix.
6. **Carry migration EOL canonicality into batch scope.** QA's erratum and Pluto's independent verification (`13b9a323`) establish a validation/migration-runner hash canonicality residual. It is not one of the 13 freeze-window landings, but it is batch-relevant validation infrastructure doctrine and must not be lost merely because it is outside the procedural table's enumeration.

## Bottom line

Use PAT's table as the procedural backbone, but not as the complete batch queue. The batch preparer needs a second technical-residual appendix carrying IVC-R9–R11, scanner v14 review status, validation-witness hardening review status, migration EOL canonicality, Gate-C artifact restore/hash reconciliation, Atlas FM-V1/FM-V2 residuals, and any settlement-isolation patch disposition. Without that appendix, a procedurally accurate batch could still certify incomplete or self-attested validation machinery.
