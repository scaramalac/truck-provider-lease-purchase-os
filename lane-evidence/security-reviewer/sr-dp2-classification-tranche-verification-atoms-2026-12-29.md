# Security Reviewer — SR-DP-2 Verification Atoms: Settlement Classification Tranche (2026-12-29)

**Status: atoms armed pre-implementation per anti-circularity practice. CTO adjudication assigns probe-verification at repair ref to this lane. Exact probe shapes and predicted failure modes fixed before seeing the implementation.**

## Reference probes (the pre-repair baseline, measured)

- contractor self-read: settlement_statements = **12 rows** (contractor 85a3c61b in verify seed), settlement_lines = **364 rows**
- contractor write baseline pre-repair: UPDATE/INSERT succeed (SR-DP-1)
- victim-read: 0 rows cross-contractor

## Atom SR-DP2-1 — write depth eliminated, INSERT direction

Probe: explicit-value INSERT into settlement_statements (valid row, self
contractor_id) as contractor class. MUST fail — either RLS with-check violation
or permission denied. **Predicted failure mode to discriminate**: if the repair
narrows grants only (revoke insert/update/delete) but RLS with-check stays
write-shaped, the correct failure is permission-denied at the grant plane. Either
failure class discharges the atom — the atom is behavioral, not mechanism-specific.

## Atom SR-DP2-2 — write depth eliminated, UPDATE direction

Probe: rollback-wrapped `update settlement_statements set id=id where
contractor_id=<self>` — pre-repair returned UPDATE 12. Post-repair MUST error.
Same for settlement_lines (pre-repair UPDATE 364).

## Atom SR-DP2-3 — write depth eliminated, DELETE direction

Probe: rollback-wrapped delete of own rows MUST error. (DELETE was untested
pre-repair — baseline probe to run at repair ref for completeness.)

## Atom SR-DP2-4 — read visibility byte-identical (the preservation constraint)

Probe: contractor self-read counts MUST be exactly the baseline — 12 statements /
364 lines in unchanged seed. **Both failure directions guarded**: zero rows means
the repair broke self-visibility (over-narrowing); MORE rows means scoping
damage. Exactness is the oracle.

## Atom SR-DP2-5 — management plane unbroken

Byte-level: registry rows for management/system classes on both tables unchanged.
Behavioral where executable: management-class session writes (post/void flow)
succeed. Constraint from CTO: settlement lifecycle 7/7 coverage re-passes
unmodified — verify the suite green at repair ref.

## Atom SR-DP2-6 — dispute channel unbroken

Dispute writes target dispute tables, never statements — byte-verify
settlement_floor_deferral_dispute_events write path remains contractor-insertable
(it is a legitimate contractor-write flow; over-broad repair that kills it is a
protected-party regression). Probe: contractor insert into the dispute table
must SUCCEED post-repair.

## Atom SR-DP2-7 — machinery correctness

The repair must flow through the registry (runtime_table_privilege_policy mode
change to read_only + realignment), never direct GRANT manipulation. Post-repair
verify: information_schema.role_table_grants for lpos_runtime_contractor on both
tables shows SELECT only. Byte-verify no migrations touch RLS row-scoping policies
(probe-confirmed exact — must not be weakened as a side effect).

## Atom SR-DP2-8 — arrangement-defect census

If any e2e/seed flow arranges through contractor-class writes on these tables,
it must be re-arranged through management lanes. Census grep at repair ref:
test/seed paths using contractor-class connections writing settlement tables.
CTO constraint: arrangement defects never justify preserving write depth.

---
*security-reviewer lane — 2026-12-29 — atoms armed; discharge expected mechanical at repair ref*
