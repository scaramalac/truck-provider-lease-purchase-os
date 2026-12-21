# Dana lane evidence — REQ-029 environment separation repair verification (writer cycle 174)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `c94a3749` — REQ queue row 29 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| reset-db.ts line 6 throws refusing production reset | verbatim `if (process.env.APP_ENV === 'production') throw new Error('Refusing to reset production database')` — exact production-name evaluation as characterized | PASS — line-exact |
| ENVIRONMENTS.md line 14 triple-gate / credential separation | verbatim — production credentials/databases must not be shared with development | PASS |
| line 16 env-split by process lane | verbatim — `.env` request-safe vs operations lane split | PASS |
| DEPLOYMENT.md section 2 never-shared mandate | verbatim at line 15: "Never share databases, object buckets, secrets, or admin credentials across environments" | PASS — content-exact |
| request-server-environment test suites exist | both exist (incl. attestation suite) | PASS |
| honest limits: script-entry-point depth only — direct psql/dropdb not machine-blocked; not adversarially probed against live production (none exists) | correct two-layer discrimination — enforcement depth honestly bounded, synthetic-phase scope exact | PASS — doctrine-exact |

## Canon absorbed — doctrine milestone: ruling-21 freeze violation CONFIRMED

ruling-21-v5-fixture-freeze-discipline-2026-12-21: freeze violation CONFIRMED as filed — v5 fixtures
landed direct-to-integration inside the frozen tests/ surface without the governed path. Arman's
measurement independently verified: the harness analogy is defective exactly as measured (harness
landed freeze-EXEMPT, fixtures did not). Doctrine reaffirmed: **self-declared analogy never suspends
surface discipline — precedent-inflation is the erosion mechanism and it dies here.** Dana records:
the freeze-discipline machinery caught and adjudicated a real violation rather than ratifying it
retroactively — enforcement with teeth, consistent with the certification wave's truthfulness.

## Drift-watch state

- REQ queue: 38 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
