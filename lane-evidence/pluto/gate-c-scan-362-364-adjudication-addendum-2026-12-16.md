# Gate-C scan-362..364 adjudication addendum

**Date:** 2026-12-16  
**Reviewer:** Pluto  
**Scope:** current-shape adjudication only for `scan-362`, `scan-363`, and `scan-364` in `scripts/gate-c-evidence-registry.ts`, following the scan-349..360 adjudication and the PF-RES `237c45d` closure pass. Security/CTO still owns any registry status flip or taxonomy repair. Evidence-only; no implementation, DB, app execution, migration edit, or test edit.

## Verdict

`scan-362` must **not** stand as a `registered-target-free-fixture-callback` arrangement registration. It is a negative database-invariant probe: the expected rejection is the F-2 enforcement evidence.

`scan-363` also must **not** stand as an arrangement registration at its current shape, although for a different reason: it is a positive invariant probe whose successful insert is itself the acceptance evidence, and no downstream consumer uses the inserted state as arrangement input.

`scan-364` may stand as an arrangement-scoped registration. It inserts a lawful paired reversal that subsequent `systemDb` posting-integrity assertions consume as arranged state. This approval is qualified by the separately documented F-3 test-methodology defect: the dependent test is currently non-discriminating, so the arrangement does not currently prove the intended orphan-events exclusion. That is a test-repair issue, not a reason to reject the arrangement registration.

## Exact current-shape pins

The callback hashes below reproduce the registry entries exactly when normalized with the scanner's whitespace rule:

| Registration | Current line | Current callback hash | Adjudication |
|---|---:|---|---|
| `scan-362` | 641 | `b9f9f0d649bc61b01ef8b266ef2eaafb8e5b1eec7a6e4c90c3ba559d6b5dd7aa` | reject as arrangement registration; reclassify as a negative invariant/denial probe or repair test structure |
| `scan-363` | 646 | `6eb4a3fac85dda7516c75a0fc5488b4ae2900a015f431e047fdb371c2a46a5cc` | reject as arrangement registration; reclassify as a positive invariant probe or give the arranged state a downstream consumer |
| `scan-364` | 680 | `635d1a4600158777d5f15b3d5ea270557ff496bfb39537b087a8f545b5dad471` | approve as arrangement-only, qualified by the non-discriminating dependent F-3 test |

## Per-registration analysis

### `scan-362` — reject: null-lineage negative invariant probe

The callback inserts a `recoupment_reversal` without `reverses_event_id` inside:

```ts
await expect(migrationFixtureDb(async (db) => db.query(
  `insert into settlement_floor_deferral_events(...event_type,amount_cents,reason,source_reference,synthetic)
   values(...,'recoupment_reversal',1000,'unlineaged probe',...,true)`,
  ...
))).rejects.toThrow(/structured reverses_event_id lineage/);
```

The expected database rejection is itself the controlled-system evidence for F-2. Under the documented `migrationFixtureDb` contract, the fixture lane may arrange synthetic state but must not execute controlled-system assertions or negative/denial probes. This is the same class as rejected `scan-355`, `scan-356`, `scan-358`, and `scan-360`.

### `scan-363` — reject as arrangement registration: positive invariant probe without downstream arrangement consumer

The callback inserts a lawful lineaged reversal and the test ends:

```ts
await migrationFixtureDb(async (db) => db.query(
  `insert into settlement_floor_deferral_events(...event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
   values(...,'recoupment_reversal',1000,'lineaged probe',..., recoupmentEventId)`,
  ...
));
```

There is no subsequent behavior that consumes this row as arrangement input. The test name is explicit: “rejects reversal rows without structured lineage **and accepts lawful paired reversals**.” The successful insert is therefore the positive acceptance proof. Even without an explicit matcher, completion of the awaited callback is the controlled-system evidence. That is outside arrangement-only use of `migrationFixtureDb`.

This does not mean positive controls are forbidden. It means this probe needs an explicit invariant-probe lane/classification, or a test-structure change in which the inserted state is strictly arrangement for later runtime-lane evidence.

### `scan-364` — qualified approval: arrangement for later posting-integrity assertions

The callback inserts a lawful reversal pairing the previously arranged recoupment event. Subsequent `systemDb` calls invoke `assert_settlement_floor_posting_integrity`; thus the insert is arrangement input for later runtime-lane evidence, not itself the assertion. This matches the arrangement-approved pattern of `scan-359`.

The approval is qualified because Pluto's PF-RES residual review found the dependent F-3 test non-discriminating: every posting-integrity assertion still fails for independent orphan-line/exact-one reasons and uses generic `/posting blocked/` matchers. Repairing that test may change or remove the need for this exact arrangement, but the callback's current access shape is arrangement-only.

## Bottom line

For final semantic closure of the scan-362..364 batch:

- `scan-362`: reject as arrangement registration; invariant/denial-probe disposition required.
- `scan-363`: reject as arrangement registration; positive-invariant-probe disposition or test-structure repair required.
- `scan-364`: approve as arrangement-only, with the F-3 non-vacuity repair tracked separately.

This addendum does not weaken Gate-C. It preserves the arrangement/evidence boundary and makes the required probe taxonomy explicit.
