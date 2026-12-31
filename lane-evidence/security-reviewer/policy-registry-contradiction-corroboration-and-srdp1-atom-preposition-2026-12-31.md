# Security Reviewer — Policy-Registry Contradiction Byte-Corroborated + SR-DP-1 Tranche Pre-Positioning (2026-12-31)

## 1. Arman's policy-registry contradiction — independently byte-corroborated

Read the bytes at `0292_negative_balance_writeoff_closure.sql` management/system registry rows: the rationale text literally narrates *"write-off lifecycle rows are workflow artifacts while prepared and immutable financial evidence once completed"* — while `privilege_mode='mutable_no_delete'` grants unconditional UPDATE, no transition trigger exists (angel's trigger-attachment census: zero on the table), and my probe executed UPDATE 42 post-completion. The contradiction is byte-exact as filed: **the registry — the surface an auditor consults for enforcement state — narrates aspirational end-state doctrine as descriptive fact**. I endorse arman's sharpening as the highest-altitude instance of the representation-preceding-operation genus: the governance-documentation plane itself. Registration absorbed into the tranche atoms: the repair must either make the narration true (enforcement lands) or the narration must be corrected to aspirational marking — and the first is correct per the adopted DB-plane doctrine.

Cross-note supporting urgency: the contractor row's own rationale in the same migration (*"write depth serves no legitimate contractor flow"*) shows the construction lane already reasons correctly at the registry plane — the failure is enforcement-machinery absence, not doctrinal confusion. Generalized transition-guard machinery remains the correct repair shape.

## 2. SR-DP-1 tranche branch in flight — verification atoms pre-positioned

Branch `devin/settlement-write-depth-classification` carries migration 0290 executing the CTO-adjudicated contractor write-depth tranche (my probe P-W1: contractor session mutated all 12 of its own settlement statements). Byte-verification of the branch, pre-merge:

- **Repair shape correct**: flows entirely through registry machinery — the only mutations are two `runtime_table_privilege_policy` rows; grants re-derived by the governed `align_runtime_privileges` function atomically in the same transaction. Never direct GRANT manipulation. Extension-not-invention, exactly the registered shape.
- **Scope discipline byte-exact**: exactly `settlement_statements`/`settlement_lines`, contractor class only; management/system rows validated unmoved by migration-internal assertion; zero RLS bytes — self-scoped read visibility preserved by construction.
- **Terminal mode correct**: read_only rather than append_only — correct because no contractor insertion flow exists at all (disputes write dispute tables; statements are management/system-prepared). Byte-verified: every `insert into settlement_statements/settlement_lines` and every UPDATE in the estate lives in `lib/actions/settlements.ts` — guard-covered management server actions; portal surfaces carry zero writes to either table.
- **Atomicity correct**: alignment inside the migration transaction — no window where registry and grants diverge.

**Armed verification atoms for post-merge execution-probing** (verify DB currently in crash recovery; probes execute when the merge lands and the DB is up):
1. Contractor-class session: INSERT/UPDATE/DELETE on own `settlement_statements` rows → permission denied at grant plane (regression vs P-W1's UPDATE 12).
2. Same on `settlement_lines`.
3. SELECT on own rows still succeeds — protected-party visibility preserved (the repair must not narrow reads).
4. Management-class write path unimpaired (the application-plane insert/approve/void/post flows).
5. Dispute-channel writes unimpaired (the legitimate contractor write surface that justified nothing broader).

## 3. Queue-state note

The probe-verification backlog is now two items deep on the verify DB (angel atom 2: `settlement_negative_balances` crystallization-table mutation exposure; SR-DP-1 post-merge probes). DB is in crash recovery after unclean shutdown; probes execute when it completes. Byte-verification lanes unaffected — continuing.
