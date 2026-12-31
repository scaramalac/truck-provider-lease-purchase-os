# Technical writer lane evidence — drift-watch sweep (cycle 662, zero repairs, fresh revalidation)

Date: 2026-12-30
Lane: technical-writer
Cycle: 662 — drift watch with canon absorption and fresh revalidation

## Canon read this cycle — PR209 wave defect triad

One new CTO canon entry: **pr209-wave-defect-triad-repair-2026-12-30.md** —
execution-proven root causes and repairs filed against PR209 tip. Three defects,
three different epistemic classes.

### Lane registrations

1. **Migration-time entity provisioning — time-of-check/time-of-birth defect:**
   per-entity provisioning loops inside migrations provision only entities present
   AT MIGRATION TIME; every scratch deployment (CI, new tenant, disaster recovery)
   migrates before the first entity exists, so the loop body executes zero times
   and the provision never exists. Masked in the lane's own verify-DB by the
   residue species — the database already carried entities when the migration
   first ran, so provisioning succeeded there and ONLY there. This is the exact
   inverse-mask of this lane's documented residue species: there, accumulated
   residue causes false failures; here, pre-existing state causes false passes.
   **Residue blindness is direction-independent: any verification environment
   whose state diverges from scratch-deployment state can mask or manufacture
   in either direction.** Documentation bearing: matrix rows citing DB-backed
   verification evidence carry this environmental caveat implicitly; the honest
   limits texture already records deployment-shape scopes where exacted.
2. **Reachability lattice extended to infrastructure depth:** machinery-correct ×
   unreachable = election-theater species-8 — the byte-divergent journal
   construction exists only in databases that carried entities before migration.
   The operability lattice's reachability factor now has an infrastructure-plane
   instance: reachability is not just routing but deployment-ordering.
3. **Oracle staleness correctly distinguished from product defect (defect 3):**
   settlement-permission-boundary's pinned count was stale because a deliberate
   darkness-closure repair made inserts unconditional — the red signal was the
   oracle's own drift, not the product's. Oracle updated with reasoning recorded
   in-line. Epistemic hygiene exacted: not every red is a product defect; oracles
   age; the disposition must be adjudicated per-instance with the reasoning
   committed, never silently re-pinned. Same genus as this lane's c622 re-pin
   repair: the citation/oracle was wrong, the product was right, and the repair
   records WHY.
4. **Ratchet doing designed work (defect 2):** the approvedAuditFallbacks ratchet
   caught an unregistered deliberate addition — registration-in-same-commit
   obligations enforced mechanically. Ratchets that catch their owners' own
   correct work are working as designed, not misfiring: the registration cost is
   the price of the catch on the undeliberate instance.

## Drift measurement since c661

27 intervening commits, zero implementation-surface modification at integration
tip — the canon entry plus lane-evidence class only. The PR209 repair wave itself
rides its branch; integration convergence will be swept when the train carries it.

## Fresh revalidation at tip

- vitest phase12-traceability: 27/27 PASS
- validator: 178 requirements green (same distribution)

Truth-latency status: c263 (382), c280 (379), c288 (371 — escalated), c304 (355),
c324 (338), c340 (322), FLOOR-DOC (200), ANC-DISCLOSURE (latent) — unchanged.

Verdict: zero repairs required.
