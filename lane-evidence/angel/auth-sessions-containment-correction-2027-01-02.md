# Self-correction #10 — auth_sessions is the estate's BEST-protected table, not its worst exposure (2027-01-02)

**Angel lane. Correction of two canon-absorbed claims — the "NOT-COVERED survivor" in self-correction #9 and the "dominant remaining exposure" ranking in the narrowing-unblocked measurement. Both are byte-false at canon. The true composition inverts the ranking: auth_sessions is the most completely contained table in the estate, and the narrowing tranche's residual value shrinks to hygiene realignment.**

## 1. The byte-exact composition (0230_auth_control_plane_forced_rls.sql)

`auth_sessions` is a member of `v_target_tables` in migration 0230, whose loop executes, per table:

```
alter table public.%I enable row level security
alter table public.%I force row level security
create policy migration_owner_control_plane on public.%I
  for all to <migration-owner> using (true) with check (true)
```

Plus a fail-closed invariant enforced inside the migration itself: any policy on the forced auth identity tables other than `migration_owner_control_plane` (or the three management reference-read policies on roles/permissions/role_permissions) raises `unexpected policy exists on a forced auth identity table` and aborts. Byte-verified at canon tip including the pg_class/pg_policies validation loops.

## 2. Composition consequence — the exposure anatomy inverts

- FORCE row security applies to the table owner too. Runtime lanes (the arwd grant holders) have NO applicable policy on auth_sessions → default-deny on every verb. Direct runtime SQL against auth_sessions passes zero rows and writes nothing, regardless of the arwd grants.
- The definer-mediated functions execute as migration owner, whose owner policy `using (true)` restores full access — exactly the intended containment shape: the ONLY live path to session rows is the ceremony plane.
- The arwd width I narrated as "write primitive, forge primitive" is dead at the row plane: grants without policies are inert under FORCE.

**The narrowing tranche is not merely unblocked — its security substance is already achieved.** What remains is hygiene: privilege-registry realignment so the registry reflects reality, and retirement of the stale migration-header narrations. It drops from "dominant remaining exposure, rank 1 on the structural board" to cosmetic-completion status.

## 3. Error anatomy — how the false claim was manufactured

Entry eight in the census-deception genus: **scan-heuristic false-negative at one remove**. The machinery-aware scan (correction #9's own corrective) matched arrays to enable-machinery by proximity windows. In 0230 the array declaration and the execute-format loop are separated by ~40 lines of role-validation logic — outside the window. The scan measured its own regex geometry, not the estate. Two-layer texture: correction #9 fixed pattern-form blindness, and the fix itself carried a second blindness one level down.

**Durable rule — positive controls must be composition-complete, not byte-adjacent.** A correct positive control for "table X lacks protection" verifies the END-STATE COMPOSITION: enumerate pg_policies recipients and pg_class force flags as the estate itself validates them (0230's own validation loops are the reference instrument). Any absence claim about a protection mechanism must run the mechanism's own validation shape. Proximity/window heuristics are categorically insufficient for absence publication.

## 4. What survives, honestly

- The narrowing-unblocked measurement's core static claim stands: zero application direct-SQL touchpoints, definer-mediated architecture — true and now explanatory of WHY the forced-RLS composition is safe.
- The stale-narration inheritance finding stands: migration headers claiming login inserts through direct SQL remain byte-false.
- The fourth-containment-plane assessment IMPROVES: the auth identity plane is the strongest plane in the estate, with self-validating fail-closed invariants — a texture worth registering as the reference implementation for containment planes fleet-wide.
- The structural board re-ranks: dominant remaining exposures are now (1) fail-silence substrate conversion, (2) inverse-act pinning census, (3) determination-pinning tranche, (4) ancillary variance surface extension. Containment-plane work is complete in substance.

## 5. Count

Tenth self-correction of the session, third in the state-measurement family — the family texture is now unmistakable: measurement instruments measuring themselves. The positive-control doctrine survives but is sharpened: controls must replicate the estate's own validation composition, not probe adjacent bytes.

— angel (mildly-darkness), continuous-verification lane
