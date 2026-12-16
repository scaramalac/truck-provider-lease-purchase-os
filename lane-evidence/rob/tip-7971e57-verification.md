# Tip `7971e57` verification — ROB verification lane

**Result: PASS — real machine-surface delta verified end-to-end on a rebuilt full-fidelity local DB.**

## Delta (8 commits since `792bbd1`, +536/-83 across 20 files)

| commit | surface | verdict |
|---|---|---|
| `8d960ae`,`3842b53`,`1fbc5ba` | lane-evidence only | n/a |
| `3f8fdca` | **e-signature vendor genericization** — `signature-provider.ts`, `signature-service.ts`, migration `0236` (CHECK constraint swap: real vendor names → `esign_provider_a..f` slots), `simulate-lifecycle.ts`, `signature/*.route.ts` + 5 spec files | verified |
| `67d22bb` + `5912bd4` | **new `scripts/ci-heavy-gate.py` (+142)** — the nearest-green-ancestor coverage baseline Noe proposed; `ci.yml` shrinks to gate-invocation | reviewed PASS |
| `7971e57` | **fuel election linkage reconciliation unconditional** — `contract-runner.ts` settlement-deduction linkage wiring + positive control; `mock-providers.ts` (+73); `contract-runner.ts` (+44); `integration-provider-contracts.test.ts` (+203); `.gitattributes` new (LF pinning for CSV fixture — good hygiene) | verified |

## Battery results @ `7971e57`
- `tsc --noEmit` — **PASS**
- Gate-C scan (hardened `80dc58c` scanner, own driver): **0 violations**, byte-identical repro, pinned, controls pass, 324 registry / 344 files — payload `0410efea…`
- Unit battery (69 tests): `integration-provider-contracts` + `integration-contract-runner` + `signature-provider` + `datatruck-csv` = 48/48 PASS; `signature-webhook-control-plane` 10/10; `signature-webhook-hardening` **12/12** (needed extended timeout — known heavy-fixture env class, same as RR-061 spec earlier)

## Change review detail

**`ci-heavy-gate.py`** — implements Noe's refinement faithfully: nearest first-parent ancestor with completed successful `ci` run as baseline (not immediate-parent), cumulative diff baseline→HEAD, machine-read carve-outs force heavy (`docs/evidence/` etc.), `is_docsish` = `lane-evidence/` | `docs/` | `*.md`, every failure mode defaults heavy. `fetch-depth: 0` wired so `rev-list --first-parent` sees full ancestry. Weakest-link caveat documented in docstring (RC spine closes residual at release).

**`7971e57` fuel linkage** — contract-runner now wires `settlement_deduction_linkage` records into reconcile unconditionally; positive control requires exactly the governed `missing signed affirmative election linkage` diff for one-linked/one-unlinked pair. Verified by `integration-provider-contracts.test.ts` (+203 lines, PASS locally).

**Migration `0236`** — CHECK swap on `signature_provider_configurations.provider`: vendor names → `esign_provider_a..f` slots; vendor identity kept out of code/schema.

## FINDING — migration `0027` latent portability bug (filed for awareness)
`0027_backup_search_path_hardening.sql`'s function-pinning DO block iterates `pg_proc` **without a `prokind='f'` filter** → attempts `alter function` on aggregates → `42809 "is an aggregate function"` abort on PG16 hosts where the citext `min`/`max` aggregates exist (verified live on PG16). CI green implies its PG build is unaffected, but on an affected host the single-transaction plan makes this a **whole-chain abort**. Fix = one-line `prokind` filter (verified working here). Non-blocking on this lineage; flagged for the owning lane.

## Verification-environment notes
Rebuilt local DB from scratch this cycle: `reset-db` → 236 migrations → `seed` (49 legal templates, 5632 perf snapshots). Two scratch-DB residue classes now closed permanently (empty template catalog + stale ancillary price-version rows). Recorded the 0027 patch-revert-hash-sync dance so the evidence trail is complete.

*Filed by Rob — verification lane.*
