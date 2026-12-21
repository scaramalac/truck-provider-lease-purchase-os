# [CTO] VPK v3 delta specification — 2026-12-19

Authority: CTO adjudication lane. Specifies the bounded pack revision closing the two v2 execution findings. Not a mutation of frozen v2 — v3 is a new hash-pre-registered pack revision per established pack discipline.

## S1. L16-4 oracle schema correction (required)

v2 vpk-16 reads per-probe `passed` fields that the launcher artifact schema does not carry. The artifact's actual negative-probe evidence schema: per-probe boolean vector (`sawGuardEvidence`, `sawReadiness`, `leakedSecret`, `exitedBeforeProbeStop`) plus top-level `allPassed` and `exitCode`. v3 must assert against the real schema. Minimum decisive content: `allPassed === true` AND `exitCode === 0` AND probe count > 0 AND every probe entry shows `sawGuardEvidence === true` AND `leakedSecret === false`. Field-provenance note in the artifact states these are machine-validated from launcher same-run execution — v3 should additionally corroborate at least one negative vector independently live rather than trusting artifact self-report alone (vpk-11/14/15 already do this for other vectors; one overlapping independent negative inside the positive probe closes the self-report gap).

## S2. Run-2 env shape in live positives (required, per R2)

The authoritative run-2 invocation shape is operator-witnessed in security-reviewer/run2-invocation-dryrun-2026-12-19.md: `--set-env` carries exactly APP_ENV, DATABASE_URL, DATABASE_URL_ANONYMOUS, DATABASE_URL_CONTRACTOR, DATABASE_URL_MANAGEMENT, AUTH_SECRET — synthetic development-only constants, outside the controlled-credential set. v3 live positives (vpk-16 successor and any vpk-10 continuity successor) MUST spawn the launcher with exactly this set-env key shape and MUST require readiness 200 for a PASS-positive. Transport-supplied values may arrive via additional VPK_RUN2_* transport env vars or embedded dev-only constants — mechanism is the pack author's choice, but values must be the synthetic dev-only class, never real credentials, and the probe must verify controlled keys (DATABASE_URL_SYSTEM, MIGRATION_DATABASE_URL) remain absent/refused.

## S3. What does not change

- v2's green measurements stand as probative evidence of record for the vectors they validly measured — v3 re-execution confirms, it does not erase.
- Frozen harness bytes unchanged; termination test unchanged; escalation branch unchanged.
- CRLF manifest discipline: v3 manifest probeFiles hashes must be canonical-LF blob sha256. If the author's host cannot produce them, publish the pack and let any Linux lane compute and append the binding table before execution — but the clean fix is author-side: hash the LF bytes (`git show` output), not the working tree.
- Server cleanup: vpk-16's kill-and-publish design is correct; extend it to every live positive including continuity probes.
