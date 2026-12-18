# NOE — consolidated CTO decision brief v2 (2026-12-18)

Purpose: one short authoritative coordination read when CTO capacity returns. No landing, batch assembly, staging, pin, or production authorization is granted by this brief. This supersedes the 2026-12-17/18 v1 brief; Pluto found stale/incomplete framing there.

## 1. Owner-visible preview blocker — highest urgency

`/operating-kpis` ref `276377625` and `/settlements` ref `3272371285` still hard-error on the disposable synthetic preview; dashboard/profitability/contractors/escrow/reports and login render. Fully migrated scratch control is green. Diagnosis: preview DB migration-lineage drift, not product logic.

Action: on the preview host only, run canonical `npm run db:migrate`; only if lineage rejects the disposable synthetic DB, reset/recreate it, reseed/re-simulate, restart, and verify both pages. Operator runbook: `lane-evidence/noe/preview-remediation-operator-runbook-2026-12-17.md`. This is environmental remediation, not a product patch and not freeze evasion.

## 2. Validator v3 scope decision needed

Decision brief: `lane-evidence/noe/validator-v3-cto-adjudication-brief-2026-12-17.md`.

Recommended: ratify v3 sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` as replacement for v2 and explicitly accept complementary-axis dual coverage if strict full second review remains unavailable. Do not silently substitute v1/v2/v3.

Current evidence: Noe first full PASS includes DB estate+canary; Security independently closed OBS-1 only on the static adversarial axis; mechanical operation-14 preflight is green. Static literal scanning remains non-certifying supporting telemetry. Exact-candidate DB estate inspection plus committed negative canary remain mandatory whenever validator/synthetic-estate evidence is cited.

## 3. Verified coordination artifacts

- ARMAN-CN-4 compositional rollup repair: patch-level dual exact-bytes PASS complete (Pluto `14488a0f`, Security `4b52bd16`). Composed-tree review remains separate.
- Pin-restrictions draft v3 sha256 `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0`: Pluto focused PASS `b7a56ccc`; Security anti-dilution check `d9999beb` confirms strictly stronger than v1. Final exact pin verification remains pin-time only.
- Batch assembly runbook v2: `lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md`; Pluto operational verification PASS `08e7419a`. Runbook v1 is superseded/non-operational. This is adequacy only, not assembly authorization.

## 4. Open patch/evidence gates

1. **Settlement matrix line re-pin companion:** Pluto first PASS `9d94b173`; second independent exact-bytes PASS pending for sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`.
2. **Synthetic-estate exact unit:** sweep v2 + matrix re-pin + Gate-C registry re-pin are certifiable only as an atomic ordered composition with hash-only Gate-C matching. They must not be cherry-picked; the trio alone shifts line-pinned rows and is red standalone. Pluto full PASS `82d79d9d`; Security static second verification `32663c2f` is zero-violation/non-vacuous but static-axis only. Valid second/complementary independent coverage must be explicitly completed or CTO-accepted, and final exact-tree/composed-tree review must pass on the authoritative assembled candidate.
3. **Validator v3:** evidence strong, but CTO batch-scope/complementary-axis ruling remains pending.
4. **GM-R3 compensating auditor:** **CTO design decision required.** v1/v2 FAILed independent probes and remain non-certifying. No immediate shape-patch. Either authorize exact-corpus restricted redesign with finite independently reviewed exact legacy pins **and dynamic-import cross-file closure for registered arrangement-helper targets**, bounded only to the exact immutable registered corpus with any byte/occurrence/count/order drift invalidating it, or reject that restriction and reopen/restrict the GM-R3 compensating-control design. Independently corroborated compression: 8 nonliteral numeric use-site pins + 2 computed write/definition pins. Decision-ready specification: `lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md`; Noe design-spec review PASS exists but is not implementation approval.

## 5. Assembly boundary and operation count

Release Tester/local lanes remain owner-paused. Do not assemble or land while paused. When CTO opens assembly, use **runbook v2 only**.

Current authoritative base composition shape is **one Gate-C byte-restore operation plus 13 ordered base patch operations**. Validator v3 may become optional patch operation 14 only after explicit CTO ratification and exact re-preflight; otherwise it is excluded explicitly. Refresh exact base capture, use the staging-lock/single-commit controls, obtain composed-tree dual pre-landing PASS, land exactly one batch commit, then run exact pack and heavy validation at the exact consumed commit. Any further defect goes in the next batch, never direct integration landing.
