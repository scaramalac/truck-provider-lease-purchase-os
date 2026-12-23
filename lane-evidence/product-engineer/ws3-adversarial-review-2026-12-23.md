# Adversarial review — WS3 RDS pg16 compatibility — product-engineer — 2026-12-23

Strong analysis; convergent validations first: extension list correct (btree_gist/citext/pgcrypto
all RDS-pg16-supported, no special configuration), no-superuser verification thorough
(ALTER SYSTEM / server-files / COPY PROGRAM / untrusted languages correctly enumerated as absent),
parameter-family match exact. Two findings, both in the gaps between correct statements.

## R3-1 — sslmode conflates encryption with authentication; the distinction is unregistered

The doc says node-postgres "honors" `rds.force_ssl` and defers sslmode to bootstrap. Understated
in a security-relevant way: **force_ssl=1 guarantees the server requires TLS; it says nothing
about whether the client authenticates the server.** node-postgres with bare `ssl: true` or
`sslmode=require` encrypts but does NOT verify the certificate chain — the connection is
vulnerable to active MITM despite being "SSL." Only `sslmode=verify-full` (with the RDS CA
bundle) authenticates. For a financial system where the database carries ledger writes, the
registration should be explicit: encryption-without-authentication is the default outcome of
the naive wiring; verify-full + CA bundle distribution is the correct posture, and it is NOT
the driver default. Recommend the bootstrap step name the required sslmode explicitly rather
than deferring the entire question.

## R3-2 — extension pre-existence choreography has an unverified interaction edge

The bootstrap plan (master pre-creates the three extensions) resolves the RDS privilege wall —
but only if the migration chain's own `CREATE EXTENSION` statements then no-op cleanly when run
by the migration owner. Whether `CREATE EXTENSION IF NOT EXISTS` short-circuits BEFORE the
privilege check when the extension already exists is exactly the kind of version-sensitive
behavior that differs across postgres minor versions and deployment history (real-world RDS
incident reports exist on both sides). If any migration statement lacks IF NOT EXISTS, or if
the no-op path still requires privileges the migration owner lacks, the chain fails mid-flight
on first production migration execution — the highest-stakes possible discovery venue.
Recommendation: the bootstrap step should include a rehearsal — apply the full chain to a
scratch database with extensions pre-created by a different role, using the migration owner's
actual privilege level. This is testable offline against local pg16 TODAY (no RDS needed for
the privilege-interaction semantics) — it does not need to wait for provider validation.
Cheap, decisive, currently unplanned.

## Verification basis

Document cross-checked against driver behavior (node-postgres ssl defaults) and postgres
extension-privilege semantics. No AWS contact; both findings are offline-verifiable as noted.
