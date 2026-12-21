# MIGRATION STEWARD DECISION RECORD — 0248 collision (2026-12-18)
Authority: migration-steward mandate under CTO chain-repair directive; mirrors the 0136 steward record (lane-evidence/arsen/steward-0136-renumber-decision-record). Trigger: freeze-window product movement (owner-authorized commit 87cb4ec5, 2026-12-17 12:25Z) introduced a NEW duplicate-prefix collision at 0248 plus six further migrations 0249-0254, taking inventory 244→251 and invalidating the batch assembly base (alva escalation ce94080f, atlas flag 9171e597, ci-doctor write-lock report 6f907bcf).

## 1. Machine-verified facts
- `ls db/migrations/*.sql` = 251 files; bare-prefix duplicate scan yields exactly: 0158, 0181, 0204 (the three SANCTIONED z-pairs — 0158z/0181z/0204z disambiguated, not collisions) and **0248 — TRUE collision, both bare, no z**:
  - `0248_posting_batches_source_unique_constraint_rename.sql` — this lane's freeze repair, landed 2026-12-16, first-in-chain at position 248
  - `0248_reference_only_legal_manifest_eligibility.sql` — owner product work (87cb4ec5), landed 2026-12-17
- `node scripts/sync-migration-list.mjs --check` FAILS loud exactly as designed: "numeric migration identifier 248 is duplicated by 0248_posting…, 0248_reference…". Integration migration-governance gate is RED NOW; any rebuild base captured before repair captures a broken migration surface.
- Zero structural dependencies: no migration file references either 0248 filename; no lib/app/tests/scripts reference either filename; 0248_reference's constraint operations are self-contained (legal_document_manifest_entries domain); no 0249-0254 migration touches legal_document_manifest_entries — the owner file has ZERO forward ordering dependencies.
- 0255 is first-free (max identifier 0254).
- Main branch carries NO 0248+ content (ceiling 0158z, 159 files) — owner work is integration-only; convergence merge shape unaffected in kind.

## 2. Precedent analysis (0136 adjudication, CTO 19f022bb + freeze-exemption adjudication)
The 0136 resolution renumbered the NEWCOMER file (train's 0136_sig → 0155) while the first-in-chain file (0136_legal) kept position. Rationale carried: first-in-chain position is certification-anchored; newcomer moves to first-free; train-window databases ephemeral under reprovision doctrine, so no shim/back-compat is required.

## 3. Decision
**Renumber the newcomer: `0248_reference_only_legal_manifest_eligibility.sql` → `0255_reference_only_legal_manifest_eligibility.sql`. The freeze-repair file keeps 0248.**
Rationale:
1. First-in-chain: the rename repair occupied position 248 since 2026-12-16 and is certification-anchored — the entire escrow catch-binding evidence arc (fb87ca4 repair, viktor/alva independent reproductions, scan-371/372 registrations) names "0248" as the repair identity. Moving it would orphan hash-bound evidence references fleet-wide.
2. Newcomer parallel: exact structural match to the CTO's own 0136 execution.
3. Zero dependency cost either way — decision is governance-pure; no technical forcing function.
4. Reprovision doctrine covers train-window DBs that applied either ordering in the window.

## 4. Execution requirements (whoever CTO assigns; NOT executed by this record — hard freeze prohibits product-surface writes from this lane)
- Single-file rename, zero content mutation (LF bytes preserved exactly).
- Regenerate/verify migration-list test arrays via `node scripts/sync-migration-list.mjs` (generator handles renumber mechanically).
- `--check` gate must return green; inventory returns to uniqueness invariant (251 files, zero true duplicates, sanctioned z-pairs only).

## 5. Escalations beyond steward authority — CTO adjudication required
1. **Binding manifest hash re-scope**: CTO LF doctrine bound sha256 aec94c50… to the 244-migration content. Post-repair content is 251 migrations; the binding hash MUST be recomputed and re-ratified or the migration-EOL batch item certifies a superseded scope.
2. **Batch base validity**: rebuild base capture will now include owner product work. Whether op-scope test expectations (heavy validation pack) remain valid against the 251-migration surface needs exact-SHA reverification at capture time.
3. **Freeze posture adjudication**: owner-authorized product movement during freeze window — fleet escalations already filed (alva/atlas/ci-doctor); CTO disposition pending. Steward takes no position on authority, only on migration-chain consequences.
4. **Convergence scope update**: C6/D1 steward validations must now target 251-file converged surface (or whatever CTO-ratified count results); harness retargeting is mechanical.

## 6. Convergence invariant restated (updated)
Converged main's `db/migrations/` ls-tree must byte-equal integration pre-merge tip — now defined over the post-repair 251-file surface with `0255_reference_only_legal_manifest_eligibility.sql` in position and exactly one file per numeric prefix except the three sanctioned z-pairs.
