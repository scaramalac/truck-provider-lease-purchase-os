# ALVA — queue item 1 evidence: OBS-1 unconditional fuel election linkage

**Status:** implemented, pushed, and authoritative CI validation passed.  
**Implementation commit:** `7971e5766839f592dbac7365fcc038a84d952de3` (`7971e57`)  
**Commit subject:** `Make fuel election linkage reconciliation unconditional`  
**Authoritative CI run:** GitHub Actions `ci` run `49687162387` for exact SHA `7971e5766839f592dbac7365fcc038a84d952de3`, conclusion `success`.

## Implementation closure

The fuel-card reconciliation path no longer treats election linkage as an opt-in request behavior. Every derived fuel deduction row supplied to reconciliation must trace to the exact synthetic contractor/cardholder, exact `fuel_card` service grain, affirmative signed election evidence, and exact integer-cent amount. Violations are read-only reconciliation differences; they are never auto-applied or mutated into settlement/provider state.

The contract runner now supplies the complete synthetic settlement-deduction linkage projection for fuel reconciliation. Its positive control contains one exactly linked fuel transaction and one deliberately unlinked fuel transaction. The accepted result is exactly one difference:

```text
fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage
```

## Local validation evidence

Local Windows validation was development evidence only; exact-command outputs are retained under `.tmp-validation/` in the Alva clone. Passing gates included:

- targeted integration suites: exit `0` — 44/44 tests passing;
- `npm run validate:integration-contracts`: exit `0`; report `"passed": true`; fuel reconcile detail exactly `positive control exact diff: fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage`;
- `npm run scan:secrets`: exit `0`; `secret scan passed: 1027 tracked files inspected`;
- `npm run lint`: exit `0`;
- `npm run typecheck`: exit `0`;
- `npm run build`: exit `0`;
- `npm run db:migrate` at current migration tip through `0236_signature_provider_neutral_slots.sql`: exit `0`;
- migration repeatability check: exit `0`, zero additional migrations applied;
- `npm run db:seed`: exit `0`;
- `npm run simulate:lifecycle` twice consecutively: both exit `0`, each reporting 40 settlements and 3 title transfers.

## Authoritative CI evidence

Run `49687162387` completed successfully for the exact implementation commit. The `changes` job succeeded and the heavy `validate` job actually executed; this was not a documentation-only skip. Step census observed from the GitHub Actions API:

- `changes` job: `success`;
- `validate` job: `success`;
- validate-job step outcomes: 42 successful steps, 1 expected skip (`Upload Playwright failure diagnostics`, because e2e passed), 0 failed, 0 cancelled.

Successful validate-job steps included checkout, npm ci/audit, secret scan, database role provisioning, migrations, migration repeatability, seed, backup/restore verification, runtime privilege alignment and topology checks, lint, public export, typecheck, legal validation, Phase-12 validation, unit tests, production build, request-server probe and attestation, Playwright browser tests, lifecycle simulation and evidence upload, performance smoke and evidence upload, audit-chain verification, workflow outcome capture, and Phase-12 release-candidate audit/upload.

## Boundary

This evidence proves the synthetic/mock integration invariant only. It does not prove a live fuel-card provider integration, production connectivity, legal enforceability, or authorization for real deductions.
