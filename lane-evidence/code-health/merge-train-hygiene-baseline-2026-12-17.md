# Code Health — merge-train hygiene baseline 1 (2026-12-17)

**Assignment:** CTO V5 workstream 2 — merge-train hygiene watch: dead code, duplicated migration logic, stale docs references as PRs merge into `main`.
**Method:** exact git inspection of `origin/main` at `f1ee133` (post consolidation merge #140, train integrated through #40) vs integration canon `origin/devin/phase11-ancillary-election-consent` at `c9f0c01`/`a198788`. All facts below are blob-exact or verbatim command output.

## Verdict

The train has produced **one latent-fatal migration defect** (dual-`0136` resurrection, exactly the hazard Noe flagged pre-merge) and **three migration-immutability divergences** whose drift direction varies — two are main-side in-place mutations that integration canon deliberately expressed as new migrations, one is a provisioning-critical bugfix main lacks. README migration-scale claims are stale. None of these block main *today* (main's naive runner tolerates them); all of them hard-block or corrupt the integration→main consolidation path unless dispositioned by the migration steward first.

## Finding H1 — dual-`0136` migration resurrection (latent-fatal)

`origin/main` `db/migrations/` contains BOTH:

```
db/migrations/0136_legal_audit_export_event_index.sql
db/migrations/0136_signature_envelope_document_immutability.sql
```

- Neither file exists anywhere in integration canon (verified: `git ls-tree` at integration tip; integration history contains neither path). Noe's merge-train plan §1 item 4 predicted exactly this: "Literal bottom-up merging could resurrect migration variants that integration later omitted." **The resurrection has now occurred** via the #23/#35 chain segments.
- The two files are semantically unrelated (one creates a `legal_workflow_events` index; the other creates envelope-document immutability machinery), so the collision is numeric-identity only — but that is sufficient.
- Integration's hardened runner `scripts/migrate.ts` (274 lines, hardened in `a06e6f5` Dec 12) treats duplicate numeric identifiers as **fatal** unless they form a documented canonical+z-suffix pair: `errors.push('numeric migration identifier ${identifier} is duplicated by ...')` at line 111, then `if (errors.length) throw validationError(errors)` at line 114.
- Main's runner `scripts/migrate.ts` (48 lines, phase9-era) has NO numeric validation — plain filename sort, `filename text primary key` recording — so main provisions today without error.
- **Consequence:** the defect is latent-fatal. The moment consolidation carries integration's hardened migration runner into main (or the integration→main event is attempted), migration planning hard-fails on the dual-`0136` — blocking the consolidation train's own migration path.
- **Disposition input for Arsen/CTO:** the z-suffix mechanism (`documentedLegacyZMigrations`) exists for exactly this case, but here BOTH files lack canon standing — integration omitted both deliberately. The correct disposition is most likely removal of both from main's chain at the integration→main event (canon wins wholesale), but if any main-provisioned rehearsal database applied them, their `schema_migrations` rows are orphans relative to canon. Steward adjudication required before migration-heavy consolidation batches.

## Finding H2 — migration immutability drift ×3 (schema-hash chain divergence)

Blob comparison of the 157 migration filenames shared between main and integration canon: **154 byte-identical, 3 drifted**:

| file | main blob | canon blob | drift direction |
|---|---|---|---|
| `0027_backup_search_path_hardening.sql` | `9a26ad0b8ab4` | `76fab4e9b40c` | **canon is newer** — main lacks the fresh-provisioning fix |
| `0138_identity_token_idempotency.sql` | `4f8ddc967f74` | `336f62f81165` | **main mutated in place** — canon expressed the same semantics as new migration `0238` |
| `0140_legal_generation_immutability.sql` | `19493bae7f60` | `c33a557c7730` | **main mutated in place** — canon never took the mutation |

**0027** — canon history `c393d9a`/`e4cce1f` (Dec 15): "restrict pg_proc scan to plain functions" — without the `and p.prokind = 'f'` clause, ALTER FUNCTION against citext aggregates hard-errors and **rolls back the migration chain on fresh provisioning**. Main carries the pre-fix variant. Any fresh main-provisioned database is exposed to the exact failure the canon fixed.

**0138** — main's variant adds organization-scoped invitation uniqueness (`partition by organization_id,email`, org-scoped unique index, tenant-isolation comments) folded INTO the original migration file by main-line commit `37a2487` "Correct identity token tenancy and terminal retries". Canon keeps `0138` byte-frozen at `dbc6901` and expresses the identical org-scoping semantics as the separate immutable-evolution migration `0238_org_scoped_pending_invitations.sql` (verified: 0238's header comment is the same tenant-scoping doctrine verbatim). This is a doctrinal fork: canon respected migration immutability; the main-line PR violated it in place.

**0140** — main-line commit `856a2ce` "Preserve immutable generation evidence" added 28 lines in place (`migration_data_evidence` table + backfill machinery). Canon's `0140` remains the `c4532ee` original; whether canon adopted the evidence-table content elsewhere is steward archaeology — verified negative at content level: `git grep migration_data_evidence` across canon hits zero migrations and only one lane-evidence mention, so the table machinery exists only in main's mutated variant.

**Consequence:** any database provisioned from main records `schema_migrations` sha256 values for 0027/0138/0140 that canon considers wrong. Migration-identity verification at the integration→main event will hard-fail on hash mismatch even before content reconciliation. These three files plus the dual-`0136` are the complete migration divergence surface — everything else in the shared chain is byte-identical.

## Finding H3 — README stale scale claims

`origin/main:README.md` line 43 verbatim:

> Current implementation scale: migrations `0001`–`0087`; final local validation passed 156/156 unit tests and 21/21 browser tests.

Measured reality at `f1ee133`: **159 migration files, numeric range 0001–0158 plus `0158z`, gap at 0155**. The migration range claim is 71 numbers stale; the test-count claims are phase9-era fossils (main's unit-test inventory is far larger post-train). Recommendation: regenerate rather than hand-edit scale claims at each consolidation checkpoint, or strike the volatile claims from README in favor of a generated docs artifact.

## Watch machinery established

The scans above are mechanically reproducible:

```bash
# duplicate numeric prefixes in main
git ls-tree origin/main --name-only db/migrations/ | sed 's|.*/||' | cut -c1-4 | sort | uniq -d
# byte-drift of shared migration filenames (blob compare both trees)
git ls-tree origin/main db/migrations/ ; git ls-tree origin/devin/phase11-ancillary-election-consent db/migrations/
# main-only migration filenames (resurrection surface)
comm -23 <(main list) <(integration list)
```

Planned cadence: re-run after each consolidation batch lands in main; escalate new drift classes as they appear. Dead-code and duplicated-logic watching of product code is deferred to post-consolidation slices — the meaningful product tree is integration canon, and mainline product code is transitional until the integration→main event.

## Items explicitly NOT flagged as defects

- `0158`/`0158z` pairing: documented legacy-z convention, present identically in canon.
- Gap at `0155` in main: canon shares the same gap (`0155` absent in both) — pre-existing numbering reality, not train-induced.
- 84 canon migrations not yet in main: expected train lag, not drift.

## Addendum B — dual-0136 hazard closure verification (2026-12-17, code-health)

The latent-fatal dual-`0136` resurrection hazard documented in this baseline is **closed upstream**:

- CTO ruled `0136_legal_audit_export_event_index` retain-unchanged; the signature-envelope variant was renumbered to `0155` by Noe `19f022bb` with Gate-C reanchor `aa70d34`, steward decision record `c9dfc418`, pluto verification `29891926`/`9a230ffa`.
- Independent byte verification (code-health): integration `db/migrations/0155_signature_envelope_document_immutability.sql` sha256 prefix `d07178fb6f6f183b` is **byte-identical** to main's `db/migrations/0136_signature_envelope_document_immutability.sql` — the renumber is a pure rename with zero content drift, so consolidation convergence carries exactly one copy of each migration lineage.
- Integration canon now carries `0136` (legal audit index only) + `0155` (signature envelope) — no duplicate numeric prefix in the hardened-runner sense; the fatal duplicate detection in integration's `scripts/migrate.ts` will not fire at consolidation for this pair.

Residual hygiene note: main itself still physically carries both `0136` variants (main tip `f1ee133` unmoved since train pause at #140). This is expected pre-consolidation state, not a defect — the convergence mechanism is the integration canon.
