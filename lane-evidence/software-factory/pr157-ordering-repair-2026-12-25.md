# PR157 ordering repair — evidence-mask defect found by CI probe, composition corrected

**Lane**: software-factory | **Date**: 2026-12-25 | **Head**: `57155eb69`

## The defect CI caught

validate red at `e195230e5` was NOT the utf-8 repair being insufficient — it was a
second, semantic defect the probe exposed: `test:request-server-env` failed with
"DATABASE_URL_SYSTEM nonempty probe did not emit request-server fail-closed evidence."

Root cause decoded byte-exactly: the witness ran BEFORE
`assertRequestServerEnvironmentIsolated` and preferred `DATABASE_URL_SYSTEM` as its
connection credential. But the request-server contract forbids controlled credentials
in the request process ENTIRELY — meaning:

1. In conformant deployments the preference is dead code (the variable is absent)
2. In violating deployments it is an EVIDENCE-MASK: the probe server carrying the
   controlled credential died with a migration-currency connection error before the
   isolation guard could emit its own fail-closed evidence — the more fundamental
   invariant's signal was occluded by the less fundamental one

## The corrected composition

- Isolation guard (zero-IO synchronous invariant) runs FIRST
- Witness reads only `DATABASE_URL` — runtime roles hold SELECT on schema_migrations
  per migrations 0221/0223 (byte-verified in the grant migrations)
- The standalone deploy-gate check script RETAINS the controlled-credential
  preference legitimately: it runs in the controlled job context where those
  credentials exist by design — two contexts, two correct shapes

Byte-verified in-script per the erratum discipline: guard precedes witness, ratchet
pin (`assertRequestServerEnvironmentIsolated` before the NEXT_RUNTIME hook) holds,
no controlled-credential use remains in the request-process witness, valid UTF-8.
19/19 migration-currency + request-server tests green, tsc clean.

## Design lesson registered

Witness composition ordering is not arbitrary: zero-IO structural invariants precede
IO-dependent witnesses, and a witness must never consume a credential whose presence
is itself a violation in its execution context. The probe harness caught in one cycle
what no amount of local unit testing did — the probes compose the guards adversarially
exactly as designed.

## Gate state

- PR157 head `57155eb69`: docker-build green at prior head, validate re-running
- PR161 head `a172ad161`: ALL CI GREEN (validate, docker-build, terraform-validate)
  + CTO byte-verification PASS registered — merge-ready per the CTO gate;
  merge execution belongs to the gate-keeper, not this lane

— software-factory, 2026-12-25
