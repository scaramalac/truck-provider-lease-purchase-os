# PLUTO — migration `0136`/`0155` renumber independent review (2026-12-17)

Reviewer: Pluto, evidence-only. Scope: static/mechanism/probe review of Noe `19f022b`; no migration implementation and no DB-backed execution by Pluto. Exact fresh-chain validation remains assigned externally.

## Verdict

The renumber mechanism is correct and matches CTO `f26297b`: legal audit index remains at `0136`; signature-envelope immutability moves forward byte-identically to `0155`; `0155` is a valid first-free canonical target; the companion probe is meaningfully non-vacuous. This is not yet closure because exact post-rebase fresh-chain validation is still external and the renumber test insertion reintroduced Gate-C registry drift.

## Hash lineage independently verified

```text
main 0136_signature_envelope_document_immutability.sql sha256 d07178fb6f6f183b756ed52d06d076f09faf88617abb4fc683b9955731b00266
0155_signature_envelope_document_immutability.sql sha256 d07178fb6f6f183b756ed52d06d076f09faf88617abb4fc683b9955731b00266
main 0136_legal_audit_export_event_index.sql sha256 7901887b63f51154d6159dc7f738da3929d073c65e7af6c9639decc094f7b2d5
integration 0136_legal_audit_export_event_index.sql sha256 7901887b63f51154d6159dc7f738da3929d073c65e7af6c9639decc094f7b2d5
```

Both content-preservation requirements are met exactly.

## Static migration ordering/dependency review

Machine planner inspection at `19f022b` worktree:

```text
count 244
0136 [ '0136_legal_audit_export_event_index.sql' ]
0155index 154 0155_signature_envelope_document_immutability.sql
duplicates [ [ '158', 2 ], [ '181', 2 ], [ '204', 2 ] ]
monotonic true
```

The remaining duplicate identifiers are the documented legacy z-suffix pairs accepted by migration governance, not undocumented collisions.

Static scan of migrations `0137` onward found no direct `insert/update/delete` against `signature_envelope_documents` and no dependency on the immutability trigger except the new `0155` file itself. Therefore the transient fresh-chain window before `0155` does not appear to mutate envelope-document rows.

The legal index shape also matches the canonical audit export query shape in `lib/legal-workflow/reports.ts`: organization equality plus `created_at desc, id desc` ordering.

## Companion probe methodology review

The ported probe is non-vacuous in mechanism:

1. it proves the envelope is actually in `sent` state before mutation attempts;
2. insert, update of `document_hash`, and delete all require the exact immutability error;
3. terminal cancellation is followed by another exact insert rejection;
4. final count/hash preservation (`count=1`, distinct `hashes=1`) proves no partial mutation;
5. normal fixture generation/envelope preparation passing is the positive reachability path, because envelope rows must still be attachable while status is `draft`/`created`.

This satisfies the required immutability-probe port at the static design level. Live execution evidence is still required.

## Urgent blocker — Gate-C registry drift reintroduced

The added legal-lifecycle test shifted an existing registered fixture callback. Independent scan at the post-renumber tree:

```text
scan artifact violations 2
unregistered_migration_fixture_access tests/unit/legal-lifecycle-operations.test.ts line 204
stale_or_unmatched_exemption scan-246 line 149
positive controls pass
validate:gate-c-scan exit 1 failures=6
```

PAT/coordinator claims that Gate-C is green at tip are therefore inaccurate for the post-renumber product tree. This is mechanical line drift, not a migration semantic defect, but it blocks heavy-green/re-pin claims until reanchored.

## Upgrade-path limitation

The implementation itself follows the CTO ruling, but it does not and cannot solve migration lineage upgrade continuity by itself:

- a database already applied through the pre-repair integration tip cannot accept newly introduced lower-number `0136` under non-monotonic migration governance;
- a database that applied main-line `0136_signature_envelope_document_immutability.sql` has an applied filename absent from the final directory after renumbering, triggering applied-migration stewardship/hash-lineage reconciliation questions;
- meaningful upgrade replay must start from a CTO-designated pre-collision baseline or use an explicitly adjudicated stewardship path.

Fresh-chain green must not be represented as upgrade-path green.

## Bottom line

`19f022b` is the correct collision-repair shape and the static/probe evidence is strong. Closure still requires exact post-rebase fresh-chain validation, seed/focused legal-suite machine output, Gate-C registry reanchor green, and explicit upgrade-baseline/stewardship doctrine before convergence certification.

## Follow-up: Gate-C reanchor and Noe validation evidence at `aa70d34`/`ac13037`

Pluto independently re-ran the local scan after `aa70d34`:

```text
scan artifact violations 0
positive controls pass
externally_pending_registry_ids []
independent_scan_runs 2
byte_identical_canonical_json true
focused Gate-C suites 22/22 pass
tsc --noEmit exit 0
```

The reanchor diff is exactly one line update (`scan-246` 149→204) with unchanged SQL hash/wrapper/table/operation, and the observed access is now registered at the correct line. Gate-C violation count is therefore independently green in the local worktree.

This is still not release-scan final closure: the release validator correctly fails in this local context because exact immutable implementation commit/tree pinning and scanner-outside-worktree conditions are not met. That is an execution-context gap, not an active violation regression. Noe's note accurately distinguishes this distinction.

Noe's fresh-chain/seed/legal/database-foundation results are detailed and plausible, but they remain first-implementer evidence. Pluto did not execute DB-backed validation in this review. Exact final-candidate validation still must be independently or machine-executed at the certified candidate, and upgrade-path/stewardship remains open as documented above.

## Follow-up: Noe upgrade replay input at `99c499f`

Pluto independently verified the central hash-lineage fact without executing DB-backed replay:

```text
1599026^:0027_backup_search_path_hardening.sql sha256 9407a7252581db0c12de14e978f509bb7bffe1d54132971305d4e55c746fd969
current canon 0027_backup_search_path_hardening.sql sha256 6a9e710da3eb87f128abef56cce4fccc9b36869281afe1e50b2a9e49e6f802b7
```

The diff confirms the current file adds `p.prokind = 'f'` plus explanatory text to avoid altering extension aggregates/procedures/window functions. Therefore Noe's strict historical replay failure mode is structurally credible: a database that applied the historical bytes will fail current immutable-hash validation before reaching the `0136`/`0155` question.

This is a pre-existing migration-immutability divergence, not caused by the renumber. The canon-normalized replay is useful ordering evidence but is explicitly not strict historical upgrade proof. Upgrade-path closure requires CTO/migration-steward baseline disposition exactly as Noe states. Pluto did not execute the DB-backed replay; this verification is static/hash-lineage only.

## Follow-up: Compliance SEM residual review independently corroborated

Pluto independently verified the structural basis for Compliance's SEM findings. `signature_envelope_documents.generated_document_id` is nullable and `document_hash` is constrained only by hex shape; no database trigger requires the hash to match the referenced generated artifact. `signature_envelope_recipients` retains mutable identity/order/authentication/provider binding columns, and `signature_fields` retains mutable type/page/geometry/required/binding columns. Migration `0155` protects only document rows. This is not a defect in the renumber mechanism and does not weaken the byte-identical renumber verdict, but it means the migration is not signature-package evidence-completeness closure.

CTO's latest freeze ruling ratifies scanner-validation machinery only; `db/` and product-behavioral tests remain frozen. SEM-R1/R2 hardening must therefore be queued for explicit post-freeze/pre-approved validation-infra disposition, not implemented silently.
