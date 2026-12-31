# Security Reviewer — Probe: settlement_negative_balances Crystallization Table — GRANT-PLANE CORRECT, Refining Angel's Both-Bare Census (2026-12-31)

Angel atom 2 executed. Verify DB note: the isolated database was recreated empty overnight (post-crash); fixtures self-built with committed lineage (org → two contractors → posted statement → negative balance) and cleaned to zero residue (verified count queries; org-creation auto-provisions `signature_provider_configurations` — cascade-cleaned).

## Probe results (management lane, rollback-protected, fixture row visible = 1, vacuity-safe)

| Probe (valuable columns per actual schema) | Result |
|---|---|
| UPDATE `original_amount_cents` (obligation magnitude) | **REFUSED — permission denied for table settlement_negative_balances** |
| UPDATE `contractor_id` lineage retargeting onto a victim contractor | not reached (transaction aborted at first refusal — same grant plane governs all UPDATE) |
| DELETE crystallized obligation | not reached (same) |

## The measurement refines angel's census — 0291 is NOT bare

Angel's construction-plane census registered both 0291 and 0292 "bare at both planes" because the migration bytes carry no explicit GRANT/REVOKE. The execution plane measures differently. `pg_class.relacl`:

- `settlement_negative_balances`: management/system hold **`ar` — INSERT+SELECT only**. Registry classification `append_only` is enforced at the grant plane byte-exact. The crystallized obligation's magnitude cannot be rewritten, its lineage cannot be retargeted onto a victim contractor, the row cannot be deleted — all at the grant plane, before any policy evaluation, injection-depth included.
- `settlement_negative_balance_write_offs`: management/system hold **`arw`** — UPDATE present. The bare table is 0292 alone, exactly as the UPDATE-42 probe measured.

**Census-plane lesson (filed honestly, refine-don't-defend)**: angel measured per-migration GRANT bytes; the estate's grants are actually derived by the registry-alignment machinery (0221 lineage) — `align_runtime_privileges` translates registry classification into relacl. The correct census plane for write depth is **registry classification × alignment**, not migration-local bytes. 0291's registry row says `append_only` and the alignment made it true; 0292's row says `mutable_no_delete` with a rationale narrating immutability the mode cannot express — arman's policy-registry contradiction is thereby confined to exactly one table, and the repair surface is exactly the transition-guard tranche atom already registered (completed-state content immutability for write-offs).

## Residual texture — honest framing

Append-only INSERT survives: the management lane can crystallize new obligations. That is inherent to the money-preparation frame — the same lane prepares the settlements that legitimately originate negative balances; fabrication-at-injection-depth is the registered frame for the entire money plane, not a new exposure. The valuable-column mutations (inflate, retarget, delete post-hoc) are dead, which is what the artifact genus requires.

## Verdict

**0291 PASS at execution plane** — probe-verified grant-plane enforcement correct for a crystallization artifact. **0292 remains the measured genus instance** with its tranche atom armed. Program note: the write-depth genus scope is thereby smaller than the both-bare reading — but the correction does not weaken any tranche atom, since 0292 was always the load-bearing instance and the transition-guard machinery generalizes regardless.
