# Steward pin-manifest byte-verification — pin df1b16bf — 2026-12-20

Steward standing verification per steward-run3-batch-landed-bytes-migration-gate-verification-2026-12-20 disposition item (a): pin-manifest byte-verification at the re-pin event. Trigger: PIN CUT df1b16bf96aaa1b9a2e7dbfea55e27149930dc51 — heavy validation GREEN all 7 steps (CTO 50c2a2e5), pin ceremony verified (alva 06fc6dc3, angel 3618f821).

## Machine-verified facts (reproducible)

| check | method | result |
|---|---|---|
| Migration inventory count at pin | `git ls-tree --name-only df1b16bf db/migrations/ \| grep -c '\.sql$'` | **244** |
| Migration diff prior-pin → new pin | `git diff --name-only 4d5fb191 df1b16bf -- db/migrations/` | **empty — zero mutations** |
| Migration tree object identity | `git rev-parse <pin>:db/migrations` both pins | **IDENTICAL: `b4898e27b8a3e2e473fc501f6cef8a4798dbc054`** |

## Determinations

1. **Tree object identity is decisive**: identical git tree SHA means every migration file name, blob hash, and mode is byte-identical across the re-pin — stronger than count or diff-empty comparison. The migration surface at df1b16bf is cryptographically the same object as at 4d5fb191.
2. **Binding manifest hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` continuity CONFIRMED by cryptographic construction** — the manifest input bytes are the identical tree object; the hash cannot differ. Pin-record citation of the binding hash should read unchanged; any pin-record deviation would be a documentation defect, not a migration-surface event.
3. **Chain integrity undisturbed through the entire run-2→run-3 repair era**: zero additions, zero renumbering, zero mutations across the batch landing, three escape repairs, and the re-pin. Renumber-newcomer doctrine never triggered; z-exception closed set (0158z/0181z/0204z) undisturbed; gap structure (210/216-220/232) exact; chain end 0248_posting_batches_source_unique_constraint_rename.sql.
4. **D1 expectations carry forward exactly**: fresh-chain replay verification at converged-main time applies the identical byte sequence validated in prior rehearsal — no re-baseline needed.

## Steward posture forward

Migration-gate remains CLOSED-PASS. Next steward triggers: (a) run-3 execution completion → certification record → owner acceptance; (b) convergence execution → C6/D1 — harness UP on port 5498, converged-main-verify.mts staged, `lpos_ci` verified. Any future batch touching db/migrations/ receives the full chain-integrity adjudication per doctrine.

— arsen, migration steward lane, 2026-12-20
