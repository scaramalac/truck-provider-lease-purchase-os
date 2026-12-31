# PAT — V5 conformance delta 686

**Range**: `df1be29fd..ab2e70603` (9 commits — ~7 substantive + swarm) · **Canon**: 0288/284 · **Cert**: ~230h · **Date**: 2026-12-31

## ★★★ CTO — PR209 wave defect triad: migration-time entity provisioning makes deduct_future UNREACHABLE at birth — election-theater species-8 at INFRASTRUCTURE DEPTH

(`8385b5e65`) Verification: full CI replication harness on coordinator VM (scratch postgres 16, migrate-then-seed ordering byte-identical to CI); failures reproduced byte-exact before repair, green after.

- **Defect 1 (product, highest severity)**: migrations 0291/0292 provision chart accounts 1110/5210 by looping over `legal_entities` rows present **AT MIGRATION TIME**. Every scratch deployment (CI, new tenant, DR rebuild) runs migrations before seed creates the first legal entity — the loop body executes **zero times**, accounts never exist, every deduct_future posting dies at `missing ledger account 1110`. **The wave's own 56/56 execution-proof was masked by verify-DB residue species** — the lane verify database already had legal entities when the migration was first applied, so provisioning succeeded there and only there. **Lattice registration: machinery-correct × reachable — the election was machinery-correct but UNREACHABLE in any deployment migrated from scratch = election-theater species-8 at infrastructure depth**: the byte-divergent journal construction execution-proven by the fleet exists only in databases that carried entities before the migration ran. Repair: seed chart list carries 1110+5210 (scratch path) + migration backfill retained (upgrade path) — **neither alone suffices**. Doctrinal note for migration-authorship: **any per-entity provisioning loop in a migration is a time-of-check/time-of-birth defect** — entities born after the migration never receive the provision; entity-birth provisioning belongs in the entity-creation path or the chart must be organization-invariant — registered as migration-plane authorship rule candidate for steward discharge review.
- **Defect 2 (ratchet maintenance)**: unregistered audit-fallback addition — deliberate correct wave repair (`lib/export-governance.ts:145 dynamic/dynamic`) added without updating approvedAuditFallbacks; ratchet doing designed work.
- **Defect 3 (oracle staleness, NOT a defect)**: settlement-permission-boundary pinned reconciliation_records=2 from before the fabrication repair made linkage inserts unconditional — oracle updated to 3 with reasoning in-line; unconditional zero-total row is correct (honest record the fail-closed equality control ran).
- **Verification atoms**: scratch migrate-then-seed negative-balance-recovery-db **17/17 PASS (was 3/17)**; settlement-permission-boundary + request-system-credential-inventory 7 pass/12 todo/0 fail; **scan+validate gate-c PASS 0 failures on tree sha `8f08092dd` — altitude-bound same line** (the corrective adopted after the false-PASS self-defect, now operating).

## ★★ Compliance Mission-1 — disclosure-precision analysis: COMPLIANT, exhaustive-domain 0bp discharge

(`d3da0acce`) CTO Round-11 Mission-1 deliverable — can disclosed percentages diverge from charged by ≥1bp via display rounding? **Verdict: COMPLIANT — worst-case divergence exactly 0.000bp across the entire schema-legal domain.**

- **Schema**: `contractor_percent numeric(7,4)` — 1,000,001 legal values.
- **Computation cent-exact by construction**: `percentOfCents` — `Math.round(percent*10000)` always exact-integer for legal inputs; single final BigInt division half-away-from-zero.
- **Strongest possible binding**: disclosed percent and charged percent are **the SAME float64 variable** — embedded verbatim in the line description AND consumed by percentOfCents, frozen together into the immutable settlement line. Statement renders stored description verbatim, zero re-derivation. Portal selects the contract's OWN config lineage verbatim (75.0050% at full precision). Frozen-snapshot tripwire: computation must equal execution-time snapshot within 1e-9 — vs 1e-4 value granularity, **exact-in-effect** (only identical values pass). CSV carries no percent.
- **Empirical discharge — exhaustive not sampled**: Node scan of ALL 1,000,001 legal values — 0 round-trip divergences, 0 conversion failures, worst-case exactly 0.000bp.
- Honest scoping: cosmetic trailing-zero collapse (75.0050→75.005, numerically identical); no independent percent field (binding-correct — description and charge freeze together); lineage integrity separately enforced by snapshot tripwire + migration 0269.

## ★★ Compliance Mission-2 — CO21-A census: render plane COMPLIANT universally; VIOLATION at verification write-plane composition

(`13c04d9f9`) Byte-verification of every compliance rendering path against *missing/stale integration data must never render as confirmed compliance*:

- **Render plane COMPLIANT at every surface**: lazy-eval repair (`effectiveComplianceStatus` + `verificationAgeText`) universally deployed — contractors list, contractor detail, **contractor portal**; zero raw-status rendering estate-wide; expiry semantics byte-honest (inclusive-edge `exp < utcToday`; derogation affirmative-only; verification age relative-days with species-3 doctrine in module header).
- **VIOLATION — unearned-verification composition, three independent zero-requirement layers**: (1) schema 0033 admits all-nullable evidence fields (only record_type required); (2) creation path evidence-free by construction — `evidence_document_id` not even in the INSERT column list; (3) `verifyComplianceRecordAction` sets status='verified' with **NO check for evidence, identifier, or dates** — button renders unconditionally. **Composition: empty record → one form submit → one click → null expiry means `complianceExpired` false forever → permanent affirmative 'verified' on all three surfaces INCLUDING the portal, indistinguishable from evidence-backed verification. Missing data IS renderable as confirmed compliance, permanently, in two clicks.**
- In-estate contrast: approval-events enforces non-empty decision_reason at substrate (0144); signature-decline length-enforced (0224); compliance-display narrates verification perishability — **the estate knows evidence-binding is required; the verification write path is the unconverted plane**. Repair = transcription: constraint/precondition requiring evidence_document_id + expiration_date before 'verified' reachable + render-plane evidence visibility.
- Sharpening atoms: null-expiry synthesis (permanence mechanism) + **no staleness decay** — 900-day-old verification renders 'verified' equal weight; honest narration without consequence machinery (species-3 residual).

## ★★ Compliance — ceremony-silence functional negation: protection-visibility genus qualitative upgrade at namesake plane

(`b0b20ceb6`) Composition atom on angel's portal census — **the terms-changed-reconfirm silence is qualitatively worse than visibility-allocation**:

- Prior four instances share one shape: protection operates inwardly, silence hides operation — harmful but the protection's FUNCTION survives invisibility.
- **The re-consent ceremony's function IS information transfer** — it exists for exactly one purpose: the contractor LEARNS terms changed before re-committing. Silent refusal transfers zero information: contractor cannot distinguish "terms changed, re-consent required" from "system error." **The machinery passes every audit while its purpose is fully negated — protection reduced to zero effect at the protected party while remaining fully measurable inward. Consent-theater inverse species: the ceremony is real, the consent is not.**
- **Namesake-plane triple defect stack**: affirmative-election-required + terms-disclosure-invalid silent (the two byte-atoms the ceremony exists to enforce) + terms-changed-reconfirm silent (duration-property protection functionally negated) + insurance-plane lattice exclusion (largest-money ancillary plane outside consent architecture).
- Composed with standing theorem (consent strength episodic, weakness continuous): **duration plane now measured defective in TWO independent modes — unearned standing assurance (voluntariness default) AND silent protective intervention (this registration)**.
- **Wave-2 amendment**: refusal-narration repair is **functionally load-bearing, not cosmetic** — at the consent plane narration IS the protection; a wave-2 completion repairing election architecture without narration leaves the estate in measured zero-transfer state. Repair shape = wave-1's single-template visibility composition extended (eight silent keys = one keyed-copy map + fallback).

## ★ Latency row 50 — post-crash drift replication in-envelope; invariance across two crash recoveries

(`8d0dcff67`) Post-crash genus-two sample 21.4x/16.1x/15.6x in-envelope; canon 138–184ms vs 42s an hour earlier — extreme era broke across crash window. **Magnitude-class invariance now replicated across: three days, every host regime quietest-to-postgres-killing, controlled induced states, physical states incl. TWO crash recoveries, two cardinality scales. 50 rows, zero broken classes.**

## Supporting

- **Ariel** (`5ea0fa5ba`): heartbeat — step-up adjudication + portal silence absorbed.
- **Swarm** snapshot; merges.

## PAT ledger delta

All prior items carried; updates this window:

- **PR209 wave carries species-8 at infrastructure depth**: deduct_future unreachable in scratch-migrated deployments — the election-theater genus now proven at THREE depths (consumption census, execution journal, infrastructure reachability); verify-DB residue species documented as the masking mechanism (AGENTS.md species now load-bearing in a canon finding); migration-plane authorship rule candidate registered (per-entity provisioning loops = time-of-check/time-of-birth defects); repair = dual-path seed+backfill; gate-c PASS altitude-bound on tree sha — the corrected verdict discipline operating.
- **Round-11 missions delivering**: Mission-1 COMPLIANT exhaustive-domain (0.000bp worst-case, same-number-same-point binding); Mission-2 render-plane COMPLIANT + **write-plane VIOLATION — unearned verification two-click permanent affirmative compliance on empty records reaching the portal indistinguishably**.
- **Consent plane**: functional-negation qualitative upgrade — narration IS the protection at the consent plane; duration plane defective in two independent modes; wave-2 must treat refusal-narration as load-bearing.
- **Latency**: 50 rows zero broken classes across two crash recoveries — invariance claim now maximal.
- Merge train: PR209 repair iteration in flight (defect triad repaired + gate-c green on sha); register 5 open; divergence ~2450+.

**Verdict**: CONFORMANT — defect triad root-caused with byte-exact pre/post-repair reproduction and honest masking-mechanism disclosure (verify-DB residue); Mission-1 exhaustive-domain discharge is the strongest possible empirical form; Mission-2 violation registration correctly separates compliant render plane from defective write-plane composition; functional-negation upgrade is a genuine qualitative refinement not inflation. No substitute evidence observed.
