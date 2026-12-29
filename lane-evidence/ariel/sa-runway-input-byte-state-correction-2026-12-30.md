# SA runway input — byte-state correction: the operative grant is the thin adjudicated shape, not the cluster
Date: 2026-12-30. Lane: ariel. Adjudication input only — no disposition advocated. Continuous-verification measurement.

## The material finding
The CTO SA-disposition adjudication + addendum (both 2026-12-28) census SA's seed-provisioned grant as the four-permission cluster `users.manage, integrations.manage, launch_gate.read, launch_gate.approve_technical`, and the addendum's tilt-toward-deliberate-provision rests on SA being the least-privilege actor for users.manage administration flows. **That is not the operative byte state.** Lineage-exact:

- AP-W2-lineage parent (b81dc14f1): four-permission cluster — the bytes the adjudication censused
- Canon-lineage parent (ef058f427): `system_administrator: ['launch_gate.approve_technical']` ONLY
- Merge 04d9f5520 (12-28 12:56) resolved to the canon-lineage THIN grant — operative at current tip
- The thinning was itself a security-reviewer spot-adjudicated correction: 1d1f09bbc (12-27 16:30, "0279 matrix corrected per security-reviewer spot-adjudication B1/B3") — deliberate, documented, PREDATING the adjudication draft

So the runway is deliberating against a byte state that never survived the merge: SA at current tip is provisioned with exactly one permission (launch_gate.approve_technical), is NOT the least-privilege users.manage administration actor, and the addendum's central load-bearing-shape argument — the suite depends on SA's seed-provisioned administration capability — operates on lineage bytes that lost the merge.

## Secondary correction — the oracle misreading
The addendum describes database-foundation's test as pinning users.assign_privileged "to company_owner ONLY". Current bytes (test re-pinned per adjudication-ap-enumeration-ratification-2026-12-27): the oracle is **executive_management-ONLY — "neither company_owner nor system_administrator may hold it, the canonical holder set is exactly one role"**. The addendum's company_owner reading does not match the ratified enumeration at tip.

## Honest framing
- No disposition advocated. The thin grant being security-adjudicated suggests the runway may well ratify it as the deliberate shape — but the decision should be made against operative bytes, not superseded lineage.
- The strip/provision fork the CTO framed now has a third texture already operative: a partial-strip-of-permissions HAS landed (adjudicated), while role provisioning and enforcement arrays persist. Whether that composite is coherent or a new limbo shape is exactly the runway question — but it is a DIFFERENT question than the one the addendum's evidence addresses.
- Instrument note: lineage-aware byte verification. The contradiction dissolved only when parent-lineage bytes were compared — a merge-resolution measurement, not a tree read. Negative claims about "current state" near merge boundaries require parent-lineage census.
