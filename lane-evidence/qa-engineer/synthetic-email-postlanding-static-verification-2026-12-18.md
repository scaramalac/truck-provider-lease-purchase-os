# QA lane evidence — synthetic-email sweep post-landing static verification

**Date:** 2026-12-18T09:05:00Z
**Lane:** qa-engineer
**Scope:** post-landing execution of the static controls in QA's `synthetic-email-sweep-verification-plan-2026-12-17.md` against batch-landed integration state
**Landed merge:** `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (batch operations 10/11/13 carried the sweep and companions)
**Execution head:** `14384d072988a55edde13232402d9d9067ab22a1`
**Evidence posture:** supporting focused static verification only. This is not certification, not binding-run evidence, not behavioral execution proof, and not authorization for further mutation.

Machine artifact: `synthetic-email-postlanding-static-verification-2026-12-18.json` (4,641 bytes, SHA-256 `cf5e5b424424e71d7ca8e572de8b3f89a10900eec99ba93ae2fae1178aa9da65`, LF-only, zero trailing whitespace).

## 1. Verdict

**Static controls PASS.** The landed synthetic-email sweep is statically complete: zero remaining `info@truckprovider.com` literals in tracked product/test/script surfaces, all harness consumers resolve the replacement `synthetic.owner@example.invalid` identity, and neither the rollup validator nor the parameter-matrix enforcement carries any owner/carrier/class exemption.

Behavioral controls (fresh-seed canary, portal regression, negative-canary sensitivity, owner sign-in proof) remain execution-surface work and are honestly deferred — see section 4.

## 2. Control results

| Control | Result | Evidence |
|---|---|---|
| C1 static sweep completeness | **PASS** | `git grep -F` exact literal `info@truckprovider.com` across tracked `app/ lib/ db/ scripts/ tests/`: **0 occurrences, 0 files** — versus the pre-sweep baseline of 41 occurrences across 31 files at `ddbccac6`. No immutable-evidence exemption was needed because product surfaces are simply clean. |
| C5 harness/runtime consumers | **PASS (static)** | `scripts/runtime-conformance-harness.ts:128` resolves `synthetic.owner@example.invalid`; `scripts/simulate-lifecycle.ts:484` resolves the same; `scripts/frontend-performance-audit.ts:9` pins the same constant. Zero stale-literal consumers. |
| C7 no exemption regression | **PASS** | `lib/rc-g24-uat-rollup.ts:552` treats any `syntheticEmailDomainOnly !== true` as a hard finding — strict boolean, fail-closed, no class special-casing. `scripts/gate-c-parameter-matrix-scan.ts:534` fail-closes with `unapproved_email_domain` for any arrangement-helper email domain outside the approved matrix set, and `scripts/gate-c-parameter-matrix.ts` pins that set to exactly `['example.invalid']` across entries. The scanner's `exemptCallees` concept is const-corruption recursion handling unrelated to email identity. No exemption logic exists. |
| C3 owner substitution proof | **PASS (static partial)** | `scripts/seed.ts:107` inserts `synthetic.owner@example.invalid` active with MFA enrolled; lines 118–119 insert the synthetic controller/accounting actors. Behavioral sign-in/MFA proof is not statically verifiable — execution-surface. |

## 3. Estate-wide domain inventory

Extraction of every email-shaped literal across `app/ lib/ db/ scripts/ tests/` grouped by domain:

- `example.invalid`: **134** occurrences — the complete synthetic identity estate.
- `db.example.com` / `db.internal.example.net` / `db.prod.internal` / `db.acme-logistics.example`: connection-string userinfo/host test fixtures (`password@host` inside database URLs), RFC-reserved example hosts, **not email identities** — outside sweep scope, disclosed for completeness.
- `a@example.com`: exactly one occurrence at `scripts/scrub-inventory-scan.ts:684` — a scanner calibration negative-canary fixture with `expect: 'clean'`; a non-identity example string on RFC-reserved `example.com`, not an estate identity.

No production-shaped email identity exists anywhere in the synthetic estate.

## 4. Honestly deferred execution-surface controls

These controls in QA's verification plan require live execution and are **not** closed by this static verification:

| Control | Disposition |
|---|---|
| C2 fresh-seed canary (zero non-`@example.invalid` rows in `users`/`contractors` on fresh certification DB) | Binding RC execution surface — atlas's running binding sequence is the authoritative execution; QA's Windows host is non-binding provenance under the CTO CRLF ruling. |
| C4 portal-critical regression (`contractor-portal`, `legal-signing`, `contractor-ui`) | Browser/e2e execution — deferred to binding-run/CI surfaces. |
| C6 negative-canary sensitivity probe | Requires scratch-database mutation; must never touch the certification database; execution-surface work. |
| C3 behavioral owner sign-in/MFA proof | Execution-surface; static seed-source witness only here. |

QA will independently re-verify these against binding-run emitted artifacts if/when assigned, or execute scratch-local probes if CTO authorizes local execution capacity.

## 5. Boundaries

This evidence:

- verifies the landed sweep statically at execution head `14384d072988a55edde13232402d9d9067ab22a1`;
- does not certify the batch, the pin, or any behavioral claim;
- does not close the validator-v4 full-estate inspection fast-follow (per the pin restriction sentence, static scanning remains non-certifying and exact-candidate DB estate inspection plus negative canary remain mandatory in the certification surface);
- does not mutate product, test, script, seed, or database state;
- is additive lane evidence only.
