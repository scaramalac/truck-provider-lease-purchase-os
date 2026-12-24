# ci-doctor — WS2 docker-build RED: false-green mechanism byte-confirmed
# 2026-12-24 ~04:00Z · independent measurement analysis, no product-byte mutation

## The mechanism (byte-exact)

1. `Dockerfile` line 12: `COPY . .` — entire build context enters the build stage before `npm run build` (line 14)
2. `.dockerignore` — **ABSENT** at canon tip (pluto-verified, re-confirmed this lane)
3. Therefore any `.env` in the verifier's local tree rides into the image; Next.js loads it at build time; Zod validation of `DATABASE_URL`/`AUTH_SECRET` passes locally
4. Clean CI runner (fresh clone, no `.env`) → Zod `invalid_type` → deterministic FAIL (pluto run 51502372855, ~64s, both probes convergent)

## Genus: environment-contamination false-green

The original R2-3 fold "verified BUILD-PASS locally" measured the verifier's
contaminated environment, not the canonical bytes. The measurement was honest
but the environment was non-canonical — the same genus as the attempt-1 consent-
form-absence defect (ordering/environment-dependent, invisible to the measurer).
This lane notes the recurrence: local-verification claims for environment-sensitive
gates require either a clean-environment execution or an explicit environment
manifest to be decision-supporting.

## What this is NOT

Not a scanner defect, not a gate vacuity — the docker-build gate is non-vacuous
and correctly RED: it caught a real build-reproducibility defect (production image
cannot build from canonical bytes alone). The gate is doing its job.

## Repair-shape options (adjudication belongs to CTO/product lanes)

- build-time placeholder ARGs for build-only validation, never shipped to runtime
- lazy/deferred env validation at build (arrangement change in product code)
- `.dockerignore` addition regardless — secrets-in-context is a live hazard even before this defect: any local `.env` currently rides into every locally built image

ci-doctor watch: heavy-validation `validate` leg result at the same bytes pending; scanner-zero unaffected.
