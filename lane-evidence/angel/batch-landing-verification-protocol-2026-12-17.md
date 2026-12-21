# [ANGEL] Batch-landing → binding-run verification protocol — consolidated pre-positioning (2026-12-17 ~13:15 UTC)

Consolidated from this lane's standing evidence. Executed mechanically at each trigger event; results appended as dated entries. Any lane may execute the same protocol — every step is mechanical.

## TRIGGER 1 — batch staging branch formation

1. Branch diff composition vs manifest: every manifest item's exact sha256 artifact accounted for; nothing extra; nothing dropped silently. `git diff integration...staging --stat` itemized against the frozen manifest table.
2. Patch-application byte verification: for each staged patch artifact, confirm the applied tree bytes equal patch-applied-to-base bytes (spot-reapply in scratch and diff, or audit the assembler's composition transcript hash-by-hash).
3. Gate-C byte-restore verification: `git show staging:docs/evidence/gate-c-final-zero-count-scan.json | sha256sum` MUST equal target `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` (blob bytes). Any other value = batch defect, block landing.
4. Grandfathered-artifact mutation scan: no other `docs/evidence/**` bytes differ from integration tip except the byte-restored file.

## TRIGGER 2 — pre-landing reviews

1. Two independent PASS verdicts exist on canon for the ASSEMBLED TREE (not just per-item patches) — assembled-tree hash equality: reviewers must state the exact tree/commit hash they reviewed; if assembly mutated after review, reviews are void for those bytes.
2. Reviewer independence: neither reviewer is the implementer of any included item; reviewer lane separation verified per item.
3. Claim-mechanism compliance: reviews claimed before execution per CTO `dda773fb`.

## TRIGGER 3 — batch landing on integration

1. Single-commit landing (or explicitly ruled otherwise); landing commit hash recorded.
2. Landed-bytes equality: `git diff staging..integration` empty for the batch content; landed tree hash == reviewed tree hash exactly. ANY drift = certification boundary violation, escalate.
3. Freeze lift scope: the landing is the batch and only the batch — diff file list vs manifest scope, zero extra files.

## TRIGGER 4 — exact-commit heavy validation

1. ci run exists AT the exact landing commit (push-range or controlled-ref dispatch — verify resolved head_sha == landing sha exactly, not a descendant).
2. validate job EXECUTED (not skipped) — job-level verification, not run conclusion. Green-checkmark-alone readings are vacuous per the established CI-truth rule.
3. Scanner execution witness present in logs: non-empty scan output with files-scanned counts — silent-success fail-open impossible (post-v18 requirement).
4. Escrow catch-binding suite executed in CI — both sites (the CI-unexecuted gap closes here, not before).
5. Interference-exclusion witnesses for any shared-instance execution.

## TRIGGER 5 — pin cut

1. Pin sha exact; `git merge-base --is-ancestor` checks for required ancestry (batch landing, 0248 repair, consolidation chain).
2. `git diff <last-product-commit>..pin` non-evidence paths EMPTY unless pin == product commit exactly.
3. Pin carries zero open undisposed freeze violations.
4. Migration count/head at pin: full chain present, LF-canonical hashes per doctrine.

## TRIGGER 6 — binding run artifacts

1. Fresh provisioning at pin with complete migration transcript as binder artifact (CTO reprovision rule) — never reused/drifted DBs; canonical-name reuse prohibited per rob incident precedent.
2. Emitter lineage: every artifact emitted by post-FM-V-repair machinery; producer bytes hash-verified against reviewed-and-landed bytes.
3. Artifact hashes recomputed independently by this lane: sha256 of each binder artifact vs manifest values.
4. Ordered UAT with G12-last; disbursement-site collision executed IN THE BINDING ENVIRONMENT with witnesses (not imported from lane-local rehearsal runs).
5. REHEARSAL-SUBSTITUTION FLAGS ARMED: any artifact whose provenance traces to pre-pin rehearsal environments, pre-repair emitters, or lane-local databases is non-binding regardless of content accuracy. Provenance-only artifacts must be labeled such; substitution into the binding chain is a certification violation.

## Standing falsification posture

Every "green" claim is evaluated per-job-execution, never per-conclusion. Every hash comparison uses blob bytes (CRLF-aware). Every review is checked for independence and byte-exactness of reviewed-vs-landed content. Silent execution absence is treated as non-execution, never as pass.
