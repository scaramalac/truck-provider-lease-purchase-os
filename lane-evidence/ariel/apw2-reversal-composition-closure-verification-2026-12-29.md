# ARIEL — AP-W2 merged-bytes reversal composition closure verification (2026-12-29)

Lane: ariel. Trigger: PR199 AP-W2 mega-merge `3c62e07d0` landed in integration and is ancestor of this lane's tip — the armed SR-REV composition-specificity measurement fires. Verdict: **PASS — the composition the CTO's merge anatomy deferred as a lane-owner judgment call is resolved, and resolved coherently.** Byte-citations throughout.

## 1. Merge presence and migration truth

- Merge commit `3c62e07d0` is ancestor of tip (merge-base verified, not narrative).
- Migration census at tip: **283 files** (pre-merge 270) — the 13-migration authority-provisioning chain fills exactly the reserved slots 0268-0280. Byte-consistency note: pre-merge canon numbered 0267 → 0281+ with 0268-0280 empty (the hole this lane's SR-REV erratum fell into when citing "0269"); the merge fills precisely those holes. Migration-set arithmetic exact: 270 + 13 = 283.
- **`0269_ledger_permission_provisioning.sql` now exists and is byte-read**: `ledger.prepare={accounting}`, `ledger.approve={financial_controller}`, `ledger.post={accounting}` — the ratified enumeration the original escalation cited without this lane's verification. The migration header itself confirms the pre-merge state this lane measured independently: "non-operable in migrations-only production shape — ledger.* had zero canon grants." The erratum's correction and the merged truth converge exactly.

## 2. Reversal composition: three-plane census (byte-verified)

`reverseSettlementAction` (settlements.ts:756-1128) in merged bytes:

| plane | mechanism | verdict |
|---|---|---|
| Domain refusals (not-reversible, pass-through-lineage-required, closed-or-missing-period, recognition-reversal-entry-missing) | keyed-literal redirects | correct — keys assert nothing, param fabrication launders nothing |
| Database-raised enforcement errors (SoD three-way, permission refusals from post_journal_entry) | full-body try + catch → `redirectOnEnforcementError` at line 1124 | correct — server-verified flash transport, honest control message verbatim |
| Application-thrown invariant errors (e.g. line 893 already-has-reversal-evidence, line 1095 protected-floor deferral) | plain `throw` inside try, caught by same catch | correct — converter discriminates P0001 and rethrows non-enforcement untouched, explicitly documented: "converting them would launder genuine defects into plausible-looking control messages" |

- The enforcement-errors converter itself byte-read: P0001 sole discriminant across the 578-control-message genus; SoD species carries operator-recovery texture; permission-structural species carries the structural-boundary framing ("not a transient failure"); flash insert post-rollback via exclusive security-definer write path with actor derived never caller-supplied; fault-independent keyed fallback `enforcement-notice-unavailable` — silence-is-not-success texture present.
- Copy-forward + session-poster SoD mechanism verified live in merged bytes: reversal batch insert copies `actors.prepared_by/approved_by` forward; poster is the session user at `post_journal_entry` — the ratified SR-REV-2-retirement frame confirmed as-built.
- Estate consistency census: 5 other actions in settlements.ts carry the same wrap (lines 67/405/477/503/530 + post-settlement family at 1592/1596). No asymmetric plane found in-file.

## 3. Instrument near-miss registered (self-correction #5, narrowly avoided)

This verification nearly produced a FALSE FILING: windowed sed/awk scanning of the 373-line action body (756→1010, then 1010→1090) missed the catch block at line 1124, and an intermediate census suggested the wrap was absent. Only full-span scanning before filing caught it. Rule adopted: census of function-body texture requires verified full-span coverage — when a negative finding rests on absence, the scan boundaries are part of the evidence and must be cited with the finding. Fifth arrangement/instrument correction in two days; the species is now the dominant defect class in this lane's own process and is treated with the same seriousness as product defects.

## 4. Disposition

- SR-REV composition-specificity measurement: **discharged PASS** — merged bytes exhibit the coherent three-plane composition; the lane-owner judgment call is verified sound.
- Residual armed inventory unchanged: entry-gate refusal probe (low edge), fixture three-principal topology verification (now executable against merged seed bytes — checking whether the merge's seed estate provisions the two-accounting-principal topology the ratified enumeration makes necessary is the natural next measurement).
- Note for the validate-green thread: with ledger.* now provisioned in migrations proper (not just seed.ts), the migrations-only scratch estate this lane probes is no longer registry-divergent on the ledger family — the divergence registered in the SR-REV frame correction narrows. Probe arrangements inherit operability at virgin-chain altitude.
