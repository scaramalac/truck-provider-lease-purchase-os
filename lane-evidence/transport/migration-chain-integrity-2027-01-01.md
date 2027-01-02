# Transport lane — migration-chain static integrity census

**Date:** 2027-01-01  
**Scope:** static byte census of `db/migrations` in the shared canon working tree. No database, server, git operation, or existing-file mutation was used.  
**Verification posture:** every positive census claim below comes from bytes read directly out of the working tree. Where I infer meaning or classify documentation coverage, the statement is explicitly marked inference/classification rather than verified SQL behavior.

## 1. Executive verdict

1. **Directory census:** `db/migrations` contains exactly **300 files**, all regular `.sql` files; no subdirectories, hidden files, or non-SQL files were present. Aggregate size: **1,777,130 bytes / 35,450 lines**. Smallest: `0113_signature_webhook_claimed_envelope.sql` (99 bytes); largest: `0225_auth_control_plane_foundation.sql` (74,336 bytes, 1,451 lines).
2. **Canonical numbering is discontinuous.** Numeric identifiers run from `0001` through `0306`, with **297 distinct canonical numeric identifiers** and these absent identifiers: **`0210`, `0216`, `0217`, `0218`, `0219`, `0220`, `0232`, `0289`, `0290`**.
3. **No canonical-numeric collision exists.** Each canonical `NNNN_*.sql` identifier occurs once. There are, however, three raw numeric identifiers shared by documented legacy z-suffix files: `0158`, `0181`, and `0204`.
4. **No truncation signature was found by lexical scan.** All 300 files decode as UTF-8, are LF-only (no CRLF, lone CR, or BOM), end with a final newline, are non-empty, have balanced lexical parentheses, have no unclosed single quote / double quote / dollar quote / block comment, and their final significant non-comment character is `;`. The state-aware scan counted **1,946 top-level statement terminators** outside strings/comments/dollar-quoted bodies; minimum 1 per file, maximum 102 (`0001_foundation.sql`). This is strong no-truncation evidence but **not** a PostgreSQL parser or execution proof.
5. **Function replacement ownership sampled clean.** The census found **344 `create or replace function` occurrences across 206 distinct function names; 63 names are multi-version**. In the required 10-function sample, every sampled version body was byte-distinct and the final live replacement body is owned by the latest listed migration. No contradicting later `create or replace` for the same sampled shape was found.
6. **Existing-evidence correction:** the mechanism clause in `lane-evidence/ariel/wave-merge-migration-ordering-preanalysis-2026-12-30.md:17` is contradicted by current bytes: the runner does **not** sort purely lexicographically. It sorts by numeric identifier first, then z-suffix position, then filename (`scripts/migrate.ts:122-126`). The practical order coincides for this tree's zero-padded four-digit names, but the mechanism claim is wrong.

## 2. Ordering and governance facts

Verified implementation facts:

- The runner recognizes canonical `NNNN_name.sql` and legacy `NNNNz_name.sql` patterns at `scripts/migrate.ts:17-18`; exactly three documented legacy z names are allowlisted at `scripts/migrate.ts:19-23`.
- Duplicate identifiers fail closed unless the duplicate is exactly one canonical plus one documented legacy z migration (`scripts/migrate.ts:110-117`).
- Ordering is numeric first, z-after-canonical second, filename last (`scripts/migrate.ts:122-126`). The same plan is what execution consumes (`scripts/migrate.ts:238-243`), and each pending migration file is read then executed in that sequence (`scripts/migrate.ts:191-198`).
- The focused test fixture explicitly expects numeric rather than lexical ordering (`tests/unit/migration-runner.test.ts:91-95`) and expects each documented z file immediately after its base migration (`tests/unit/migration-runner.test.ts:110-134`). I did not execute the test; this is static evidence of intended/guarded behavior.
- Product documentation agrees: migrations execute in numeric migration-identifier order, not lexical filename order (`docs/MIGRATION_ROLLBACK.md:7`).

The three z pairs physically present are:

| numeric id | canonical file | legacy z file | governance evidence |
|---|---|---|---|
| `0158` | `0158_approval_evidence_type_relevance.sql` | `0158z_approval_keying_lineage_bounds.sql` | z file starts its correction at `db/migrations/0158z_approval_keying_lineage_bounds.sql:1-8`; exact exception named in `docs/MIGRATION_ROLLBACK.md:11` |
| `0181` | `0181_legacy_nonindependent_verification_sweep.sql` | `0181z_legacy_quarantine_transition.sql` | exact exception named in `docs/MIGRATION_ROLLBACK.md:11`; z ordering fixture at `tests/unit/migration-runner.test.ts:127-129` |
| `0204` | `0204_exact_reversal_journal_lineage.sql` | `0204z_financial_approval_role_bootstrap.sql` | exact exception named in `docs/MIGRATION_ROLLBACK.md:11`; z ordering fixture at `tests/unit/migration-runner.test.ts:130-132` |

**Classification:** under a strict raw-number definition these are numeric collisions; under the repository's actual migration governance they are three explicitly bounded legacy exceptions, not uncontrolled collisions.

## 3. Numbering discontinuities

| missing id(s) | byte-verified neighboring chain evidence | documentation classification |
|---|---|---|
| `0210` | `0209_scoped_permission_consistency.sql` exists and starts at `db/migrations/0209_scoped_permission_consistency.sql:1-8`; next is `0211_approval_scope_permission_registry.sql`, starting at `db/migrations/0211_approval_scope_permission_registry.sql:1-8` | **Documented permanent gap.** `docs/MIGRATION_ROLLBACK.md:12` says `0210` is intentionally unused and must not be backfilled. |
| `0216`-`0220` | `0215_ancillary_charge_ledger_links.sql` starts at `db/migrations/0215_ancillary_charge_ledger_links.sql:1-8`; next is `0221_runtime_privilege_governance.sql`, whose ordering comments begin at `db/migrations/0221_runtime_privilege_governance.sql:1-8` | **Documented suspended/permanent-if-higher-lands gaps.** `docs/PHASE13_RUNTIME_PRIVILEGE_GOVERNANCE.md:21-23` says suspended SaaS migrations `0216` through `0220` are not integration candidates and become documented permanent numbering gaps if higher migrations integrate first. Higher migrations indisputably exist in this tree. |
| `0232` | `0231_enforcement_permission_resolvers_definer.sql` starts at `db/migrations/0231_enforcement_permission_resolvers_definer.sql:1-8`; next is `0233_evidence_submission_resolver_anonymous_revoke.sql`, which explicitly says `0231` remains a frozen head at `db/migrations/0233_evidence_submission_resolver_anonymous_revoke.sql:1-6` | **Undocumented discontinuity in canonical product docs found by this scan.** Older lane evidence observed `0232` as a free slot (`lane-evidence/noe/migration-0155-renumber-dependency-input-2026-12-17.md:7`), but I found no current canonical `docs/`/runner text assigning or permanently retiring it. |
| `0289`-`0290` | `0288_auth_throttled_attempt_audit_visibility.sql` starts at `db/migrations/0288_auth_throttled_attempt_audit_visibility.sql:1-8`; next is `0291_negative_balance_recovery_machinery.sql`, starting at `db/migrations/0291_negative_balance_recovery_machinery.sql:1-8` | **Current-tree discontinuity; explanation exists only as lane-coordination evidence, not landed canon.** ARIEL recorded that an unmerged dispute branch carried `0289` and that `0290` was only inferred/reserved (`lane-evidence/ariel/wave-merge-migration-ordering-preanalysis-2026-12-30.md:9-13`, `:33-34`). That does not make either file present in this tree. |

**Consequence assessment (inference, not execution evidence):** the missing numbers do not by themselves break the runner because the runner orders existing numeric identifiers rather than requiring contiguity. They are nevertheless migration-chain discontinuities that must be treated as intentional reservations or retired numbers; silently backfilling them after higher migrations have been applied would create exactly the late-ordering hazard the migration governance documentation is trying to avoid.

## 4. Byte-completeness census

Method used: a state-aware lexical scanner read every byte and tracked single-quoted strings, double-quoted identifiers, line comments, nested block comments, PostgreSQL dollar-quoted strings/tags, parentheses, and statement-ending semicolons. This is a truncation scan, not a server parse.

| check | census result |
|---|---:|
| regular `.sql` files | 300 / 300 |
| UTF-8 decode failures | 0 |
| zero-length files | 0 |
| BOM files | 0 |
| CRLF or mixed-line-ending files | 0 |
| lone-CR files | 0 |
| files missing final newline | 0 |
| files with unclosed quote/comment/dollar quote | 0 |
| files with nonzero lexical parenthesis balance | 0 |
| files whose final significant non-comment byte is not `;` | 0 |
| files with zero statement semicolons | 0 |
| statement terminators outside strings/comments/dollar bodies | 1,946 total; min 1; max 102 |
| single-statement files | 72 |

Representative endpoint byte-verification: the current tip `0306_decision_reason_egress.sql` declares its purpose and function at `db/migrations/0306_decision_reason_egress.sql:1-25`, and its final migration-internal validation block closes with `end;` / `$$;` at `db/migrations/0306_decision_reason_egress.sql:94-112`. The file therefore has a complete final statement shape rather than a dangling fragment.

Chain pinning digest: using runner order (numeric, then z-after-base, then filename), I computed

`sha256( for each file: UTF8(filename) + NUL + lowercase hex sha256(raw file bytes) + LF )`
= **`9a8f2047c80674e60eee17f442953117155be4e23999e1f4a0cffccf1d54e38d`**.

Endpoint raw-file hashes under that digest were `0001_foundation.sql` = `a9125a3bbaa091dfcc4d717ca283ffc9bacb42cdf2279efa133d70bf44d486e1` and `0306_decision_reason_egress.sql` = `209fbc928aefa4880dbc95c640346e28c8476d7c6941806fca63f308b4a94600`.

## 5. Multi-version function replacement sample

Census method: state-aware extraction of each complete `create or replace function` statement, ordered by the actual runner ordering. Function-body hashes below are SHA-256 over the exact bytes between the first PostgreSQL dollar-quote delimiters after `as`; full hashes are shown for the latest body. "Chain" uses `migration@start-line`. Every row had a distinct body hash at every listed version, so these are real replacement sequences rather than identical no-op copies.

| function shape | versions and replacement chain | verified final body owner |
|---|---|---|
| `validate_ancillary_election_consent()` | 18 versions: `0159@64; 0160@3; 0161@19; 0162@6; 0164@12; 0165@3; 0166@11; 0167@11; 0170@3; 0172@3; 0175@4; 0177@4; 0178@4; 0190@4; 0191@4; 0195@54; 0202@183; 0221@11` | `db/migrations/0221_runtime_privilege_governance.sql:11-161`; create header byte-read at lines 11-16. Body SHA-256 `1e01667d748d36eeb188a8674aa6f7046bc3cb21982ec9699638cda7d26a00e4`. |
| `validate_approval_event()` | 18 versions: `0144@175; 0146@3; 0149@8; 0150@3; 0158z@38; 0180@4; 0184@4; 0185@130; 0189@136; 0190@171; 0194@4; 0199@4; 0202@373; 0203@4; 0205@52; 0207@28; 0211@193; 0214@33` | `db/migrations/0214_approval_scope_fail_closed.sql:33-218`; create header byte-read at lines 33-38. Body SHA-256 `73f686f7630f802c2e4c12654f7878d2d087ede5cce76f471d8b7b5f44b8ca38`. |
| `validate_ancillary_charge_consent_lineage()` | 10 versions: `0171@14; 0190@352; 0192@4; 0196@4; 0198@4; 0201@62; 0202@572; 0204@104; 0205@307; 0215@448` | `db/migrations/0215_ancillary_charge_ledger_links.sql:448-588`; create header byte-read at lines 448-454. Body SHA-256 `a9289017fcfefd7ebf4f426d45386082c519e5c2c511ff776af6e571d2d7229b`. |
| `validate_evidence_reference()` | 10 versions: `0144@47; 0146@111; 0151@3; 0153@3; 0154@3; 0156@3; 0157@3; 0185@29; 0189@24; 0197@32` | `db/migrations/0197_scoped_reconciliation_authority.sql:32-144`; create header byte-read at lines 32-38. Body SHA-256 `7d26584932d6a143d310c197f2af0423e7e8fbf52e64b5eaf01c13e5330da0d5`. |
| `enforce_settlement_line_basis()` | 5 versions: `0040@59; 0047@16; 0053@374; 0235@19; 0242@330` | `db/migrations/0242_protected_floor_waterfall.sql:330-397`; create header byte-read at lines 330-335. Body SHA-256 `a01e34e8732ad0ce050d45360e03f27607926693f40b618670c662a5957b1a50`. |
| `validate_settlement_floor_deferral_event()` | 5 versions: `0242@171; 0244@124; 0245@190; 0246@211; 0247@93` | `db/migrations/0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql:93-276`; create header byte-read at lines 93-99. Body SHA-256 `167b85053468c2307e15a0c88c550c3c4770a67b7e2d193ae06f66447333e0d8`. |
| `record_privileged_step_up_ceremony(text,uuid,text,bigint,text)` | 5 versions: `0255@29; 0257@12; 0261@23; 0285@16; 0286@20` | `db/migrations/0286_step_up_ceremony_predicate_composition.sql:20-120`; signature/header byte-read at lines 20-29. Body SHA-256 `333be27fff293b3cc5609aa7d568f75a968c452698e60740fc0c2751e9bd1b86`. |
| `align_runtime_privileges(text)` | 3 versions: `0221@218; 0223@569; 0225@1252` | `db/migrations/0225_auth_control_plane_foundation.sql:1252-1446`; signature/header byte-read at lines 1252-1258. Body SHA-256 `dadb954b6250ddcb9ae6c678546045727b0b57a0e046062baa093986fe463865`. |
| `legal_complete_contractor_embedded_signing(uuid,text,boolean,boolean,boolean,text)` | 3 versions: `0224@434; 0254@13; 0302@351` | `db/migrations/0302_legal_signing_session_binding.sql:351-793`; signature/header byte-read at lines 351-363. Body SHA-256 `06bcb3bf1da64804990f8eba5ce86d6f887ea82781cda25000c49c7f9a632245`. |
| `auth_begin_password_login(text,text,inet)` | 2 versions: `0225@360; 0288@32` | `db/migrations/0288_auth_throttled_attempt_audit_visibility.sql:32-108`; signature/header byte-read at lines 32-44. Body SHA-256 `b16b2014d3cba9df39de4791fa5b3ed96e554883a2ed3175c1dedcce162ba062`. |

### Overload control / caveat

Function **name alone is not always a sufficient identity**. `public.step_up_recent_failure_count_scoped` illustrates why: the original 3-parameter shape appears in `0293` at line 113, a 4-parameter action-class shape appears in `0294` at line 34, and `0300` both drops the 3-parameter phantom overload and replaces the live 4-parameter shape. That exact sequence is visible at `db/migrations/0300_step_up_scoped_session_binding.sql:69-83`; the final 4-parameter body spans lines 74-131 and has body SHA-256 `301a98e77eb963243725e3577935467ccf63eb9beb73ea512d00fcceeb43ba2f`.

One non-`OR REPLACE` creation exists intentionally after dropping an older overload: `public.audit_insert_scoped` is dropped at `db/migrations/0226_scoped_audit_native_fields.sql:9` and recreated with an expanded signature using plain `create function` at `db/migrations/0226_scoped_audit_native_fields.sql:11-32`. This is not a violation of the sampled `CREATE OR REPLACE` ownership rule, but it means a complete production function inventory must reason about exact signatures and drops, not just names.

## 6. Limits

- This is **static verification only**. I did not start PostgreSQL, replay migrations, invoke `pg_parse_query` ( unavailable here ), execute the migration runner, or inspect a live catalog. Therefore the correct claim is: **no lexical truncation/discontinuity signature exists in the bytes**, not that every statement is semantically valid PostgreSQL or that the chain executes.
- Body-owner conclusions are static chain-order conclusions. A later `ALTER FUNCTION`, grant/revoke, or trigger attachment can alter operational properties without replacing the body; those mutations were not treated as body ownership changes.
- The scan contradicts the ordering-mechanism clause in ARIEL line 17 for the current tree, but does not negate ARIEL's separate historical observation that `0289` existed on a branch at that time. That branch file is simply absent from the canon migration directory censused here.
