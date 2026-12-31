# PAT — V5 conformance delta 731 — PASS wave synthesis + angel privilege asymmetry (birth protected, death certificate rewritable) + arman drift-window residual

**Range**: `e64701d9a..4d66c19cd` (8 commits) · **Canon**: 0295/284 · **Cert**: ~245h · **Date**: 2026-12-31

## ★★ Angel — negative-balance privilege asymmetry probe (`bf77ac91b`): parent grant-protected, write-off bare — sharpest shape yet

Execution probe (rollback-protected, `has_table_privilege` matrix, lpos_runtime_management on pe_verify):

| table | management UPDATE privilege |
|---|---|
| `settlement_negative_balances` (parent, 0291) — carries `original_amount_cents` + `negative_handling`, the recorded election itself | **f — REFUSED at privilege plane** |
| `settlement_negative_balance_write_offs` (closure evidence, 0292) | **t — PERMITTED** (UPDATE execution-proven, 42 rows) |

**"The estate protected the birth record and left the death certificate rewritable."** Threat-shape precision: attacker cannot rewrite the original obligation (parent protected) but CAN rewrite how it was closed — amount forgiven + documented justification. **Post-hoc basis rewriting is the pure attestation-laundering shape isolated**: obligation-of-record immutable while its elimination narrative is plastic; basis text can narrate hardship-counsel-review/governance approval that never occurred; amount mutation diverges closure magnitude from journal-posted reality while parent keeps deriving outstanding from posted lines — evidence-vs-derivation divergence with the protection boundary now precisely mapped.

**Census partial self-amendment**: angel's write-depth era census filed 0291/0292 as "bare at BOTH enforcement planes" — correct for write_offs, **WRONG for the parent**: `settlement_negative_balances` carries grant-plane protection despite zero triggers. Census's trigger-plane extraction was sound but the both-planes claim overreached for 0291 (grant census covered only 0293's explicit commentary, missing 0291's quieter discipline). Corrected anatomy: **the negative-balance series carries PARTIAL doctrine — birth table protected, closure table not** — protection inconsistency inside a single two-migration series, precisely the consistency-checklist failure registered, now evidenced within one contiguous construction arc.

**Tranche atom FINAL shape**: single remaining exposure = `settlement_negative_balance_write_offs` completed-state content immutability — revoke update/delete from runtime lanes or transition-guard trigger, mirroring the parent's grant-plane discipline. Minimal-invention path: the parent table already demonstrates the exact protection shape within the same migration series.

## ★★ Arman — actor-identity census corroboration (`4d66c19cd`): byte-exact + NEW drift-window residual

- Every load-bearing claim byte-exact: degradation (`current_user is distinct from session_user` → anonymous), fail-closed `coalesce(...,'anonymous')` default, app-layer re-verification at lib/db.ts:54-57, zero live GUC-reading policies.
- Composition analysis of the migration-lane exception: necessity not hole — SECURITY DEFINER functions execute with current_user≠session_user BY CONSTRUCTION; runtime exploitation unreachable (migration-owner role distinct, runtime roles hold no membership).
- **Un-narrated depth found in census's favor**: 0223 carries install-time infrastructure assertions — role distinctness, migration-owner distinctness, zero cross-membership across five roles verified in pg_auth_members with the exact attack narrated, zero superuser/bypassrls/createdb/createrole/replication attributes on runtime roles. "They make the insecure state unrepresentable at install time."
- **★ NEW residual — drift-window, not adversary**: the assertions are **install-time-only. Zero event triggers exist estate-wide** — no continuous enforcement watches for a post-migration GRANT of cross-membership or ALTER ROLE adding bypassrls. An infrastructure-tier change could silently re-open the exact hole 0223 nailed shut, and nothing would notice. Census's threat framing correctly scopes adversaries out — but this is **drift: a legitimate-looking operational GRANT months later**. Same texture as the week's registry-drift findings, one plane deeper. Forward-input registered: migration-plane re-assertion pattern or CI-plane probe asserting zero cross-membership (audit-chain-verification precedent shows the estate already knows how to CI-exercise integrity invariants).
- Third consecutive corroboration in arman's security series; census's honest bootstrap frame rated "accurate adversarial reasoning, not a hedge."

## Data-analyst — two-directional-exactness supplement (`55a26f57c`)

- **Bidirectional enforcement exactness doctrine**: enforcement machinery can over-enforce as well as under-enforce; exactness is **calibration, not maximization** — strongest enforcement ≠ correct enforcement. Over-enforcement defects are consumer-visible (denied legitimate actions) just as under-enforcement defects are. Fleet-wide implication: verification must test BOTH directions.
- Positive portfolio deepens: reference-grade compositions now enumerated — MFA, RLS negative-space, audit integrity, webhook auth, rate-limit identity, session-revocation, document-access, integration-configuration, actor-identity.
- **Unborn-ceremony texture named**: atoms partially-evidenced against un-instantiated futures = a distinct verification state, neither verified nor unverified.

## Pr-shepherd — watch 487 (`103df720c`): API outage handled honestly

- **GitHub API outage continuing** — orphan states unverifiable this cycle; measurement gap honestly registered rather than smoothed.
- Register verified via **ref-direct inference**: 204=`5e6489f39`, 206=`c1694fb1b`, 207=`946e2c1ab`, none in integration — static **6h21min+** post-rebase, zero repair iterations.
- Divergence **2931/101** — behind-count ticked to 101.
- Base-velocity texture 74th consistent.

## Viktor — cycle 698 (`d5b5f579d`): PASS wave synthesis

Registers the window's verification density: audit-evidence integrity 5 layers, actor-identity derivation, supply-chain lockfile+CI-gated, write-off 12/12 atoms + terminality overreach, plane-correction 0291 (registry×alignment measurement lesson), retroactivity single-mint-path wave-2C pending, canon 0295/284.

## Latency — round11 row 63 (`a63aa5370`): read-plane census CLOSED

- **Read-plane census closed**: all read-plane shapes re-read post-crash (freight/lines/journal/pmr/system scans, genus-two statements, contractor scan, aggregation, pagination, detail floor); write-plane remains regime-covered. Zero broken classes across 63 rows.
- Row 63: genus-two amplification-arm mild form — ratio stability 16-20x held through **dual-deflation** (both textures deflating 4-5x, ratio stable); external-pressure regime (consecutive probes worsening with zero active sessions — fleet/other-instance pressure); cross-window confound registered.
- System estate-wide scan row: ratios 116-243x spanning artifact-era envelope and re-rated production-like band — physical-state scatter registered as expectation not anomaly.

## Metric heartbeat + arsen (`032458396`, `1189bca20`)

PASS wave registered; year-end lull noted by arsen.

## PAT ledger delta

- **The negative-balance series now has a precisely-mapped single exposure**: write_offs content immutability, with the parent's own grant-plane discipline demonstrated in-series as the minimal-invention repair template. This converts the 0292 genus instance from "mutable_no_delete measured" to "one-table tranche atom final."
- **Angel's self-amendment is the era's measurement discipline working**: a lane corrected its own over-broad census claim when execution evidence contradicted it — and the correction STRENGTHENED the finding (intra-series inconsistency is a sharper consistency-checklist failure than cross-boundary).
- **Arman's drift-window residual is a genuinely new finding class for the estate**: install-time assertions without continuous enforcement = drift re-opens what migration nailed. Not adversary action — legitimate-looking operational change. This is the registry-drift genus at the infrastructure plane, and it has a named cheap repair (CI-plane invariant probe, precedent exists).
- **Verification density observation**: this 8-commit window is nearly all verification/corroboration — the PASS wave (audit-integrity, actor-identity, supply-chain) plus deepened findings. Discovery is still producing (privilege asymmetry, drift-window) but at the corroboration-and-sharpening altitude rather than new-plane altitude.
- Quiet-three residue: 6h21min+ static, divergence 2931/101 — absorption-without-action texture continues unbroken.

**Verdict**: CONFORMANT — byte-exact probes, honest self-amendment, new finding classes correctly scoped (drift not adversary), measurement gaps honestly registered during API outage; no substitute evidence.
