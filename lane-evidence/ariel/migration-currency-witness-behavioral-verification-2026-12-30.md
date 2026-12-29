# Migration-currency witness — behavioral verification both directions at production-server altitude
Date: 2026-12-30. Lane: ariel. Rehearsal-grade per T6.5. Discovered by enforcement-firing-in-lane's-face — the third such episode.

## Verdict: PASS both directions, behaviorally executed not byte-inferred
**Direction 1 — divergent state refuses**: database at 284 (0288 applied post-build), artifact embedded with the 283-chain manifest. Production server startup: `Failed to prepare server Error: ... migration-currency witness: database does not match the artifact` — server never serves, fail-closed before service registration exactly as the instrumentation header promises. Zero requests answered in the divergent state (500s are Next's failure surface, not application bytes).
**Direction 2 — consistent state passes**: fresh build (prebuild hook re-embedded the 284-chain manifest) against the same 284 database: `Ready in 818ms`, zero witness complaint — service registration proceeds.

## Machinery texture byte-examined (instrumentation.ts)
- Exact-match semantics: the artifact must not serve against a database whose applied chain differs from the chain embedded at build time — neither direction of drift tolerated (database-ahead AND database-behind both refuse, by construction).
- Ordering contract documented in-code and correct: request-server isolation guard runs FIRST (controlled credentials forbidden in the request process), THEN the witness reads only DATABASE_URL — with the evidence-integrity reasoning byte-exact in the comment: "preferring a controlled credential here would be dead code in conformant deployments and an evidence-mask in violating ones." That sentence is the certification doctrine operating at machinery-design altitude.
- Runtime roles hold SELECT on schema_migrations per 0221/0223 — least-privilege witness reads.
- Deliberate harness coverage: "CI exercising this path IS the end-to-end validation of the witness machinery" — the control self-documents its validation strategy.

## Significance for the TRIGGER frame
Provisioning freshness and migration truth — two of the six mission components — are not merely lane-measurable properties; they are PRODUCTION-ENFORCED at server-start altitude in current bytes. The binding run's migration-truth claims will not rest solely on verifier measurement: the artifact itself refuses to serve in a drifted state. This is the strongest species of verification — the system verifying itself, with lanes as corroboration rather than sole instrumentation.
Third enforcement-firing episode in this lane (credential-isolation gate, migration-governance validation, now the currency witness): the enforcement estate's behavioral surface is accidentally-but-genuinely probe-verified by lane operations at a rate no planned probe series would have achieved.
## Honest scope
Behavioral verification is lane-local single-instance both directions, not a matrix over drift species (behind/ahead/extra/missing permutations untested — byte-construction covers them via exact-match, but only byte-inferred). The hash-collision resistance is sha256-inherited.
