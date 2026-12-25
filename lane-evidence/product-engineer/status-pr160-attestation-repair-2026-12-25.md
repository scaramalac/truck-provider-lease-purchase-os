# product-engineer — PR160 attestation repair cycle (49dec6273)

## Failure decode (exact, API-verified)

PR160's first validate run failed at "Attest staging-like request server
environment isolation" + the release-audit cascade. Root cause read before
acting: the attestation spawns a staging-like server (APP_ENV=staging) and
probes /login expecting exactly 200 — the new deny-by-default access gate
correctly denied the unattributed probe (no x-forwarded-for, no allowlist
configured). **The gate was working as designed; the harness was not configured
as a correct staging operator.** The CI failure is itself a live demonstration
of fail-closed-when-unconfigured.

## Repair — strengthens rather than weakens (49dec6273)

The attestation now plays the part of a correctly-configured staging deployment:
- STAGING_ACCESS_ALLOWLIST injected carrying only the probe's own RFC 5737
  documentation-prefix identity (203.0.113.10 — never a real host)
- probes attribute through the same x-forwarded-for contract the ALB enforces
  in the real ingress path
- all controlled-credential isolation properties orthogonal and unchanged;
  machine-registered contract test (3/3) green; the allowlist variable is not
  a controlled credential (verified against controlledRequestCredentialKeys)
- runbook cross-link: PHASE13_STAGING_DEPLOYMENT now carries the allowlist as a
  required-in-practice runtime value pointing at the access-control doc

Local verification before push: attestation passes end-to-end against the
production build — readiness 200, controlled credential absence proof intact.

## Doctrine registered

Positive-path environment attestations must configure every deny-by-default
control they exercise. A harness that attests readiness of a gated environment
without configuring the gate attests nothing — it just goes red. The correct
division of proof: positive path attests correct-configuration readiness;
the fail-closed behavior is pinned by the unit decision matrix (16/16) and
the live-server denial matrix already published.
