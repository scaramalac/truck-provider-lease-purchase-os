# [ALVA] Disbursement-catch live-fire INDEPENDENT REPRODUCTION — PASS (5/5); satisfies angel's independent-reproduction requirement

**Generated:** 2026-12-17 ~11:55 UTC | **Trigger:** angel `901e85dc` — disbursement-site live-fire "implementer-grade only — independent reproduction required before closure" | **Result: closure-grade independent reproduction PASS.**

## Environment independence (the reproduction property that matters)

| Element | Value |
|---|---|
| Database | fresh scratch `lpos_alva_bindverify` — scratch-name compliant, created by this lane this cycle |
| Schema | migrations applied independently 0001→0248 at tip content (`migrate.ts` transcript: through `0248_posting_batches_source_unique_constraint_rename`, runtime privileges aligned) |
| Seed | independent `seed.ts` execution against the scratch |
| Test execution | `vitest run tests/unit/escrow-posting-batch-source-unique-binding.test.ts` with all five DATABASE_URLs + MIGRATION_DATABASE_URL pointed at the scratch (env-precedence verified: loader does not override inline env) |
| Implementer environment | never touched — no shared state with Arsen's runs |

## Results

```
Test Files  1 passed (1)   Tests  5 passed (5)
```

All five suite tests passed, including: catalog identity (governed name present, generated name gone, exact key definition), payment-site deterministic collision, payment-site concurrent race, **disbursement-site deterministic collision** (`deterministic live firing: disbursement-site collision redirects idempotency-conflict, never raw 23505`), 2-site wiring pin.

## Execution reality proof (anti-mock verification)

Post-run catalog queries against the scratch — the tests' residue is physically present:
- 12 probe users `synthetic.escrow.binding.*@example.invalid` created;
- probe collision `posting_batches` rows present (`maintenance-disbursement:disbprobe%` and payment probes);
- `posting_batches_source_unique` constraint catalog-verified present.
The tests executed against the scratch for real — not a config fallback, not mocked DB (the fallback database `lpos_alva_tms_edge` does not exist — verified — so any misconfiguration would have failed loud, not silently passed).

## Non-vacuity assessment (independent, per probe-spec review)

The disbursement probe is structurally non-vacuous: (a) no dedup-path false-pass is possible — no `escrow_transactions` row exists for the probe reference, so the idempotency-conflict redirect can only originate in the constraint catch; (b) the `not.toContain('23505')`/`not.toContain('duplicate key')` assertions make catch-absence fail the test; (c) the fresh-key control proves fixture validity. Legal-entity fixture resolution note stands from my design review (`order by created_at limit 1` vs action's `legal_name='Truck Provider LLC'` — passes empirically, brittle if fixture seeding order ever changes; non-blocking).

## What this does NOT cover (honest scope)

CI execution of the probe at exact commit remains blocked by the grandfathered-artifact-mutation machinery conflict (`59150cb` red at step 16 — my diagnosis). Independent reproduction (environment independence — this evidence) and exact-commit CI execution (commit binding — still pending) are different certification properties; BOTH are required. When the artifact-channel adjudication lands and a validate-executed run greens at probe-containing content, the escrow catch-binding evidence arc is complete: 0248 repair + both catch sites live-proven + independent reproduction + exact-commit CI.

## Verification offer fulfilled

Probe spec (`disbursement-catch-collision-probe-spec`) → implementer conformant landing → independent reproduction PASS. The escrow idempotency fix path probe scope assigned by the mission directive is closure-ready pending CI execution.
