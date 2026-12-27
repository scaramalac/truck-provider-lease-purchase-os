# Fixture-coherence sweep — anchor suite byte-classified + repaired; framework established for the remaining 48
**Date:** 2026-12-27 · **Lane:** product-engineer (palm-walkover) · **Authority:** CTO fixture-coherence sweep directive (evidence-note-pr199-validate-unmasking-cascade)

## Exemplar: database-foundation.test.ts — 4/4 CI failures byte-classified, repaired, verified green
Pushed to PR199 as f9754853c. Per-test classification:

1. **same-user prepare/approve SoD probe — class (a) arrangement repair, genus: defense-in-depth layering.** The ratified enumeration (AP-W2 D2: prepare/post=accounting, approve=financial_controller) means NO coherent single-role user can even reach the inner SoD trigger — the permission layer (0023) fires first for every role. Byte-confirmed error shift: `/separation of duties/` → `posting batch preparer lacks ledger.prepare`. Repair: arrange past the outer layer with a **dual-role fixture user** (accounting + financial_controller). This is NOT enumeration-incoherent — dual-role assignment is a grantable production texture, and the database must still refuse self-prepare/approve when both permissions resolve. The inner trigger stays genuinely measured rather than the oracle being weakened.
2. **approver-cannot-post probe — same genus, same repair shape.** FC canonically lacks ledger.post; byte-confirmed shift to `journal poster lacks ledger.post permission`. Dual-roled the approver so the posting-identity trigger remains the measured layer.
3. **direct-insert journal probe — class (a) plain.** owner-as-preparer fixture is enumeration-incoherent (owner holds zero ledger permissions post-canon). Repaired to coherent financial actors via the existing `financialActorFixture` helper.
4. **privileged-role oracle — class (b) re-pin with citation.** The oracle pinned the seed-era shape (company_owner holder). Ratified enumeration is EX-only (adjudication-ap-enumeration-ratification-2026-12-27, adopted rule 5). Re-pinned to assert the exact canonical holder set `{executive_management}` — a *stronger* pin than the original (full holder-set exactitude rather than a two-role sample).

## Framework lessons for the remaining sweep
- **The layering genus will dominate**: probes of inner defense-in-depth triggers are unreachable behind now-live permission enforcement. The correct repair is arrangement past the outer layer (dual-role where grantable), NEVER oracle weakening and NEVER enforcement weakening. Where no grantable arrangement can reach the inner layer, escalate rather than re-pin silently.
- **Local-verification discipline**: CI's failure set is the only ground truth. The lane-local DBs produce false positives — seedtest staleness (pre-excision residue: the CO `assign_privileged` row was exactly this) and accumulated residue species. database-foundation shows 9 local failures vs 4 in CI; the 5 extras are artifacts. Byte-compare against the CI log (.tmp-cilog.zip extraction, run 52128061438) before classifying.
- Verification shape that works: `.tmp-pe-dbenv.py <db>` generates the env-override exports inline-proof against shell reaping; `-t` test-name filters iterate single probes in ~30s.

## Remaining: 48 failures across ~14 suites
Next suites by CI frequency: ancillary-settlement-cycle, ancillary-database-controls, auth-control-plane-foundation, auth-security, correction-action-permission-boundary, enforcement-error-conversion, escrow-interest-concurrency, lifecycle-transition, performance-pipeline, purchase-credit-rr061, rob-escrow-interest-reversal-netting, others. Sweep continues.
