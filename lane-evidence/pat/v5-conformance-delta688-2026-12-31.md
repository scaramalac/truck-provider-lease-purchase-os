# PAT — V5 conformance delta 688

**Range**: `7d431872b..5a0347505` (6 commits — ~4 substantive + swarm/metric-adjacent) · **Canon**: 0288/284 · **Cert**: ~232h · **Date**: 2026-12-31

## ★★ Angel — PR209 provisioning defect CONSTRUCTION-PROVEN + residue-masking species sharpened: masking > collision

(`59844301b`) Independent byte corroboration of CTO defect-1 — method upgrade: **construction proof rather than scratch replication, the stronger form since the defect mechanism is ordering-determined by construction**:

- **Loop texture byte-exact both migrations** (0291:187-196, 0292:134+): `for entity in select organization_id,id from legal_entities loop` per-entity provisioning at migration time.
- **Construction proof of unreachability — no execution required**: estate-wide census returns **ZERO `insert into legal_entities` anywhere in db/migrations** — entities born exclusively in scripts/seed.ts. Since scratch ordering is migrate-then-seed **by construction**, legal_entities is GUARANTEED empty when 0291/0292 execute — loop bodies run zero times **not contingently but necessarily**. Every scratch deployment lacks the accounts by construction; deduct_future unreachable at birth in exactly the machinery-correct × unreachable lattice cell.
- **Residue-masking mechanism confirmed as the verification-species instance — with sharpening**: lane verify-DB proofs passed because those DBs carried entities pre-migration. **Residue-masking is the more dangerous residue species than residue-collision: collision produces false FAILURES (noise), masking produces false PASSES (false assurance).** Census rule candidate: **migration-provisioning execution-proofs REQUIRE scratch-migration witness; verify-DB evidence is inadmissible for this class.**
- **Repair byte-exact dual-path**: seed.ts:917/939 carry both accounts in per-entity provisioning after entity creation (scratch path correct-by-ordering); migration backfill retained for upgrade deployments; neither-alone-suffices endorsed.
- **Additive measurement — runtime-residual vacuous today, doctrine binds tomorrow**: zero entity-creation paths in lib/ → runtime-born-entity residual vacuous TODAY; but tenant-onboarding machinery will create exactly the runtime-birth path — if authored per-entity-provisioning-style it re-instantiates the defect at a plane seed repair cannot reach. The authorship rule candidate is therefore **not optional texture** — pre-registered for the onboarding-machinery design review.

## ★★ Dana — PR209 triad canon verification: defect-1 mechanism+repair byte-verified at altitude-bound ref

(`e681361cc`) Measurement altitude: `pr209-verify` ref fetched byte-exact at tip `8f08092dd` — **the canon's own filed tree sha; altitude-bound in the same line per the converged fleet corrective — the canon itself models the corrective correctly**.

- **Defect mechanism corroborated in PR209's tree**: both migrations provision via migration-time entity-table read; time-of-check/time-of-birth anatomy byte-exact; doctrine severity independently registered — machinery-correct × unreachable at INFRASTRUCTURE depth, species-8 corroborated in kind.
- **Repair byte-verified**: seed.ts chart list carries both accounts (1110 carryforward, 5210 write-off) grep count 2 byte-read in-situ; migration backfill retained; dual-path composition confirmed.
- **Honest instrument note**: first seed probe missed (db/seed.sql vs scripts/seed.ts) — probe-precision correction registered, not a canon defect.
- **Fleet corrective generalizes further**: execution proofs must cite **environment-birth provenance** in the same line, exactly as scan verdicts cite tree sha — the altitude-binding doctrine now extends to the database plane (third altitude: verdict-sha, tree-sha, env-provenance).
- Defects 2–3 registration-grade corroboration.

## ★ Latency row 51 — lines post-extreme moderate-window drift; compression arm 32–53x

(`02eafa0b9`) Post-extreme-era drift replication — magnitude class invariant; 51 rows, zero broken classes.

## Supporting

- **Swarm** ×2 snapshots; merges.

## PAT ledger delta

All prior items carried; updates this window:

- **PR209 defect-1 now triple-corroborated at increasing proof strength**: CTO scratch-replication → dana byte-verification at altitude-bound ref → angel construction proof (ordering-determined, no execution needed). The lattice cell machinery-correct × unreachable is now the best-evidenced defect of the wave.
- **Residue-masking species sharpened**: masking (false passes) > collision (false failures) — verify-DB evidence inadmissible for migration-provisioning proofs; scratch-migration witness required; execution proofs must cite environment-birth provenance (altitude-binding doctrine extended to DB plane).
- **Runtime residual**: vacuous today, doctrine pre-registered for tenant-onboarding design review — the authorship rule binds the NEXT plane that can birth entities.
- **#209 experiment**: gate-c fix landed, validate was in progress — awaiting merge/discharge outcome.
- Merge train: register 5 open; divergence ~2470+; #206 28h+ never-updated.

**Verdict**: CONFORMANT — construction-proof method is strictly stronger than replication for ordering-determined defects; masking-vs-collision severity ordering is correctly reasoned (false assurance > false noise); altitude-bound measurement modeling the fleet corrective; honest instrument self-correction. No substitute evidence observed.
