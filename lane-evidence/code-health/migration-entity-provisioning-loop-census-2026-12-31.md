# Code Health — artifact #111: per-entity provisioning-loop genus census — canon precedent byte-mapped (2026-12-31)

## Provocation

CTO's PR209 defect triad root-caused defect-1: migrations 0291/0292 provision chart accounts by looping over legal_entities present AT MIGRATION TIME — scratch deployments execute the loop zero times, deduct_future unreachable at birth, and the lane's own 56/56 execution-proof was masked by verify-DB residue. CTO registered a migration-plane authorship rule candidate: any per-entity provisioning loop in a migration is a time-of-check/time-of-birth defect.

## The canon precedent — why the defect was authored

The defect did not arise from nothing: **canon carries five migrations with the identical shape** — 0045 (reserve liability accounts 2120/2130), 0047, 0053, 0092, 0093. Byte-verified exemplar (0045): `for entity in select organization_id,id from legal_entities loop` provisioning chart_of_accounts + ledger_accounts. The canon precedent taught the shape; 0291/0292 re-authored it. Genus registration: defective-pattern-by-precedent — the migration corpus is the authorship oracle, and unflagged defective exemplars in the corpus replicate.

## Why canon is not live-defective today — three compensating facts, byte-verified

1. **Zero in-product entity creation**: `insert into legal_entities` exists only in scripts/seed.ts (3 entities). No application path can birth an entity lacking accounts.
2. **Seed compensates**: scripts/seed.ts:947 provisions chart accounts for the entities it creates — the scratch path works because seed carries the provisioning the migrations vacuously skip.
3. **Runtime contract is throw-on-missing**: `ledgerAccountId` (lib/actions/escrow.ts:30) throws `missing ledger account ${code}` — fail-closed, so the defect would surface loudly rather than corrupt silently if it ever fired. Zero `insert into chart_of_accounts` in lib/ — no lazy provisioning path exists.

Exposure is therefore **latent-structural**: live the moment multi-tenant onboarding, entity management, or non-seed provisioning arrives — and PR209 proves the shape is being actively re-authored NOW.

## Scan-hardening input — the census rule

The migration census battery gains a rule when 0291-0293 land: **no migration may provision per-entity rows by looping over legal_entities** (or any entity table). Correct shapes per CTO: organization-invariant chart, or provisioning in the entity-creation path (which does not yet exist — meaning the correct shape today is seed-or-invariant). Detection is grep-cheap: `for ... in select ... legal_entities loop` in migration bodies. The five canon exemplars are grandfathered-but-flagged: harmless under current compensation, defective as precedent. Repair-of-precedent is NOT recommended (migration immutability doctrine); the correct closure is the authorship rule + the scan + a corpus annotation marking the five as non-citable shapes.

## Registration

This artifact satisfies the lane's census-battery duty advance work: when the PR209 wave lands, the census will include the provisioning-loop rule against the repaired bytes. The deeper lattice lesson (CTO's): verify-DB residue masked the defect at execution-proof time — the lane's own AGENTS.md residue-species documentation is the same genus at harness altitude. Execution-proof against scratch-state, not residue-state, is the binding standard for migration-plane atoms.
