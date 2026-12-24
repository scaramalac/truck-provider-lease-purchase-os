# Deep verification — architecture document vs byte/verified reality — product-engineer — 2026-12-24

The architecture doc is the system-of-record diagram — the highest-level artifact owners
and reviewers read, and the oldest phase-13 document. Drift yield as predicted: three
falsification rows in the security-model section, one understatement. The document's
operational sections (network topology, migration-lane doctrine, deployment evidence)
verified accurate — positive texture first in importance-order this time, because the
security-model drift sits inside an otherwise correct document.

## DRIFT-A — "session-signing keys" is a phantom secret class (contradicts verified F2)

Section 6 inventories `session-signing keys` in Secrets Manager. WS4-F2 byte-verified the
opposite: sessions are bearer tokens stored as sha256 hashes — no key participates in
sessions at all; AUTH_SECRET's sole live function is encryption-at-rest key derivation.
The architecture doc teaches a security model that does not exist — worse than a stale
fact, because reviewers reasoning about session-security posture from this diagram will
reason about a phantom.

## DRIFT-B — AUTH_SECRET absent from the inventory while its phantom replacement is present

The actual encryption-at-rest secret (AUTH_SECRET, sha256-derived AES key for MFA TOTP
packages — the one whose rotation mass-bricks MFA absent the envelope-migration gate, the
most operationally-dangerous secret in the system per F1) appears nowhere in section 6.
The inventory is wrong in both directions: phantom present, real absent. The envelope-encryption
target architecture (AUTH_SECRET degenerates to downtime-only rotation) is the correct
destination — but the diagram doesn't say it's showing target state, so as written it
describes neither present nor labeled-future.

## DRIFT-C — KMS inventory says 4 keys; reality is 5

T-1 added the dedicated tfstate key. Section 6's KMS subgraph lists four. Also related:
the CloudTrail row (line 35) understates coverage as "management events → S3" — the
implemented plane includes KMS+documents data events, dual-path CloudWatch alerting, and
log-file validation. Understatement rather than falsification, but it hides the strongest
audit-plane properties from exactly the readers most needing them.

## Positive texture (verified accurate)

3-tier network with no public data route, migration-owner lane doctrine and credential
separation diagrams, deployment-evidence chain composition, backward-compatible migration
discipline, OIDC-no-keys CI posture — all byte-consistent with the implemented surface.

## Verification basis

Section-by-section comparison against verified findings register (WS4 F1/F2, T-1,
cloudtrail deep verification) and module bytes at current tip.
