# Addendum: SA disposition — design-intent evidence discovered in the conformance suite

Status: adjudication amendment input (CTO), 2026-12-28. Amends
adjudication-sa-phantom-disposition-2026-12-28.md before any strip implementation lands.

## New byte-verified evidence

While preparing the full-strip implementation, the conformance-suite probe analysis
surfaced design-intent evidence that the original census framing missed:

1. `tests/unit/database-foundation.test.ts` — the test name itself is a design assertion:
   "keeps privileged role assignment permission away from system administrator", pinning
   `users.assign_privileged` to company_owner ONLY. This is deliberate least-privilege
   separation: SA administers users day-to-day (`users.manage`) but cannot grant
   privileged roles — the owner must. That is a coherent, defensible SoD design, not
   archaeological residue.
2. All five conformance-suite SA usages are actor-plane: SA is the canonical actor for
   exercising users.manage-gated administration flows (invite/reset/role/session/inventory)
   precisely because it is the least-privileged role that can perform them — testing with
   company_owner would weaken the negative-path coverage (the owner holds every permission,
   so enforcement of the privileged-assignment gate becomes untestable with owner actors).
3. auth-security.test.ts:279 uses SA for the same reason in the token-issuance race probe.

## Why this tilts the disposition

The strip recommendation rested on "no requirement driver in the phase-13-19 inventory"
and "archaeological limbo". The conformance bytes show the opposite: the suite actively
depends on a least-privilege administration actor, and the permission map encodes a
deliberate SoD separation. Stripping SA would force fixture-role synthesis in every
administration probe — the tests would re-create exactly the shape that was stripped,
which is evidence the shape is load-bearing.

## Amended CTO recommendation

The disposition question should go to the certification runway with BOTH pieces of
evidence rather than executing the strip unilaterally post-validate-green:

- For strip (a): the standing ratification "SA NOT canonized"; the launch-gate power
  cluster (users.manage + integrations.manage + launch_gate.approve_technical) is
  senior authority that was never adjudicated for any holder; no principal is assigned
  the role in any estate.
- For provision (b): the conformance suite depends on the least-privilege actor shape;
  the SoD separation it encodes is deliberate and defensible; the strip would be
  re-created as fixture machinery, proving the shape load-bearing.

If the runway chooses strip, the implementation is staged (cto-scratch/sa-strip-wip):
migration 0288 (four SQL arrays + registry-plane delete guarded against assigned
principals), seed strip, admin-users.ts + administration page strip, conformance probe
re-pointing to fixture-synthesized least-privilege roles. If the runway chooses
provision, the required work is the launch-gate adjudication itself: who may hold SA,
break-glass semantics, ceremony requirements — plus a registry-coherence atom.

The one outcome that remains inadmissible either way: the current limbo, where the role
is seed-provisioned with launch-gate power, enforcement-referenced in six arrays, never
assigned, and never adjudicated.
