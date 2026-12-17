# TECHNICAL WRITER — migration-hash canonicality + readiness inventory documentation repair (2026-12-17)

Lane: Technical Writer (`achieved-apple`)
Branch: `devin/phase11-ancillary-election-consent`
Integration HEAD reviewed in clean documentation worktree before publication: `a58177fde46003069cd93c7783371bc6d41ab219` (`a58177fd`)
Reviewed tree hash at that audit point: `52c9c3adba2f369188af266339cc6e79c59ab0a6`
Canon was merged forward through `c4b57a21` before publication; incoming commits were lane-evidence only and did not alter the audited product/docs surface.
Status: documentation-only repair; no product runtime, schema, test, script, or `docs/evidence/` content changed.

## Canon read first

Read current CTO and fleet canon including:

- `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`
- `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md`
- `lane-evidence/cto/revert-forward-enforcement-clarification-2026-12-17.md`
- `lane-evidence/cto/convergence-execution-runbook-2026-12-17.md`
- `lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md`
- `lane-evidence/pluto/batch-adjudication-table-review-2026-12-17.md`
- `lane-evidence/qa-engineer/migration-manifest-eol-canonicality-finding-2026-12-17.md`
- `lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md`
- `lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md`

Hard-freeze scope was respected. The CTO freeze enumeration covers `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`; this lane changed only root `docs/*.md` current-state documentation plus this lane-evidence note. No validation infrastructure or product surface was modified.

## Phase 11 traceability re-audit

Re-audited the repaired Phase 11 traceability state at the integration tip. No new substantive row defect was found in this pass:

- main Phase 11 matrix rows: 37;
- supporting implementation-control rows: 3;
- consolidated RTM `P11-*` rows: 37;
- stale `41/41` wording in Phase 11 matrix/CSV: absent;
- malformed table rows: 0 in the prior structural check shape;
- no product commit landed after writer commit `99841c17` through the reviewed origin tip, so the prior semantic row reconciliation remains current.

Accordingly, this pass does not rewrite `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` or `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`; rewriting accurate rows merely to create churn would not improve documentation truth.

## New documentation drift repaired

### 1. Migration manifest hash was misdocumented as canonical

`docs/ARCHITECTURE-CURRENT-STATE.md` previously described `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b` as the canonical migration-list manifest hash. QA's erratum and Pluto's independent reproduction prove that hash is a CRLF-worktree artifact in a long-lived Windows lane checkout, not cross-host canon.

The document now states the correct current truth:

- on a fresh LF-conformant checkout, `node scripts/sync-migration-list.mjs --check` reports 244 dynamically reconciled migrations and manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`;
- `91f6f01e...` can still be emitted by CRLF-contaminated worktrees because current implementation hashes raw working-tree bytes;
- that difference is a validation-evidence canonicality defect, not evidence of different migration ordering;
- host-local raw-worktree hashes are not binding cross-host evidence unless they carry LF-canonical provenance;
- the coherent normalize-versus-fail-closed doctrine remains a CTO/migration-steward batch decision.

A matching current-state limitation was added: migration hash evidence is host-EOL-sensitive pending batch repair across runner, ledger, release evidence, and manifest tooling.

This documentation does **not** ratify QA's normalization patch. It only records that the patch/proposal exists as batch input and that doctrine is unresolved.

### 2. Production-readiness inventory counts were actively misleading

`docs/PRODUCTION_READINESS.md` is explicitly dated 2026-12-11, but two inventory statements had become misleading enough to correct rather than leave as silent folklore:

- `70 versioned migrations` corrected to `244 versioned migrations at the 2026-12-17 integration snapshot`;
- `41-template package` corrected to `49-document inventory at the 2026-12-17 integration snapshot`.

The status note now explicitly says the row statuses remain a dated readiness checklist, not a fresh independent certification, and points readers to `docs/ARCHITECTURE-CURRENT-STATE.md` and `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` for current-state/validation classification.

## Independent verification in the clean documentation worktree

The clean documentation worktree has LF migration bytes (`git ls-files --eol` sample: index LF, worktree LF, attr `text eol=lf`). Exact command output:

```text
node scripts/sync-migration-list.mjs --check
sync-migration-list: dynamic reconciliation conformant (244 migrations)
sync-migration-list: manifest count=244 sha256=aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
```

Focused validation after the final documentation edits:

```text
npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts
Test Files  2 passed (2)
Tests       29 passed (29)
```

```text
npm run validate:legal
legal package validation passed with execution blockers: 49 documents, 185 decision rows
```

```text
npx tsx scripts/validate-phase12-traceability.ts
phase 12 traceability validation passed: 175 requirements (Awaiting legal or professional approval: 29; Awaiting management approval: 1; Blocked by an external dependency: 2; Implemented but not independently verified: 87; Missing: 7; Partially implemented: 49)
```

Structural/custom check output after the final edits:

```text
phase11_main_rows 37
phase11_supporting_rows 3
p11_csv_rows 37
41/41_in_phase11_or_csv False
stale_70_migration_count_in_prod_readiness False
stale_41_template_count_in_prod_readiness False
correct_counts_in_prod_readiness True
canonical_hash_in_architecture True
noncanonical_hash_qualified True
```

`npm run validate:legal` rewrote generated `build/legal-validation.json` as a side effect; it was restored before publication because it is not a technical-writer deliverable.

## Non-claims

- No full heavy validation, Playwright suite, production deployment, fresh database migration, or binding release-candidate certification was run.
- No CTO/migration-steward doctrine decision is claimed. LF normalization versus fail-closed validation remains pending batch adjudication.
- No legal, accounting, provider, security, management, or production approval is claimed.
- Historical lane evidence that quoted `91f6f01e...` was not rewritten; this note and the current-state documentation correction are the errata pointer for readers.
