# Deep verification — restore drill path — product-engineer — 2026-12-24

Standing-assignment continuation, cross-layer path verification. The drill document is
high-quality at the design level (recomputed-witness and scope-boundary folds visible and
correct). Verified at runtime-function depth: one procedural incoherence found, plus one
live-defect confirmation.

## R-R7-1 — the drill is incoherent about schema head when the restore point lags canon head

Step 4 requires the restored schema to "match the expected migration head"; step 6 boots a
scratch application against the restored database. But a PITR restore returns the database
as of the RESTORE POINT — its migration version is whatever was applied at that timestamp,
which in general lags current canon head. The procedure never reconciles this: there is no
step re-applying migrations forward from the restore point (the standard restore-recovery
choreography, and exactly what the migration lane exists to do — now executable post-D-1).
Consequences as written: (a) step 4's pass criterion is ambiguous — matching CURRENT head is
impossible for any restore point preceding the latest migration, so the drill either
spuriously fails or the criterion silently degrades to "matches whatever was there" (no
verification content); (b) step 6's application smoke runs an app expecting current-head
schema against a potentially-lagging schema — false failure signal, or worse, misread as a
backup-integrity problem when it is a version-skew artifact. Correct repair is one step:
after restore, run the migration lane against the restored instance to bring it to canon
head, THEN perform schema verification (which becomes meaningful: post-forward-migration,
the head must match exactly) and smoke. This also exercises the migration lane against real
restored data — a second verification dividend for free.

## Live-defect confirmation — WS1-D1 still open in canon

Byte-verified during this pass: `final_snapshot_identifier = "${var.name_prefix}-final-snapshot"`
remains a STATIC identifier in aws-data at current tip. This is the WS1-D1 collision defect
(destroy-with-snapshot is single-use; the second destroy fails) — fixed in the consolidated
hardening patch that awaits adjudication on the eldest register. Confirmed the patch item
is still relevant and the defect still live: no remediation has landed through other paths.
The eldest register (patch integration, WAF/tfstate/flow-log decisions) remains the correct
next adjudication target — now four remediation waves behind the review series it predates.

## Verification basis

Drill document procedural analysis against RDS PITR restore semantics and migration-chain
versioning; aws-data module byte inspection. No execution required.
