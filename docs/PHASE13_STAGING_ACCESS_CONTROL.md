# Staging access control and noindex — application layer

## Doctrine

Staging must never be world-readable by default. The application-layer enforcement
is bound to the deployment identity itself: `APP_ENV=staging` activates both the
noindex emission and the deny-by-default access gate. There is no separate enable
flag — an opt-out variable is exactly how staging becomes public accidentally, so
none exists. Operators who genuinely want open staging set the allowlist to the
explicit wildcard `0.0.0.0/0`: an overt, greppable decision rather than an
absent-minded omission.

## What the application layer enforces

Implemented in `proxy.ts` (the Next.js edge proxy) over `lib/staging-access.ts`:

1. **Noindex emission** — when `APP_ENV=staging`, every response carries
   `x-robots-tag: noindex, nofollow, noarchive, nosnippet`. The emission is
   environment-bound, not configuration-dependent: exactly staging emits it, and
   production can never carry it no matter what an operator sets. This is the
   application-layer control against indexing of staging content; it complements —
   does not replace — the edge-layer controls below.

2. **Deny-by-default access gate** — when `APP_ENV=staging`, every request other
   than the health probe is evaluated against `STAGING_ACCESS_ALLOWLIST`
   (comma-separated exact IPv4 addresses or IPv4 CIDR ranges):

   | Condition | Verdict |
   |---|---|
   | Non-staging environment | allow (gate inert) |
   | Path is `/api/health` | allow (probe exemption, see below) |
   | Allowlist absent/empty | **deny all — fail-closed when enabled-but-unconfigured** |
   | Client IP unattributable (no `x-forwarded-for`) | deny |
   | Client IP matches an entry | allow |
   | Otherwise | deny (403, `cache-control: no-store`, content-free body) |

   Malformed allowlist entries never match; malformed client IPs never match.
   Fail-closed everywhere: a parsing defect widens nothing.

3. **Health-probe exemption** — `/api/health` is exempt because the load balancer
   must reach it unauthenticated or the service never enters rotation. The probe
   is content-free by design (`app/api/health/route.ts` discloses only up/down, no
   version, schema, or tenant data), so the exemption widens nothing.

## Client IP attribution

The gate reads the first entry of `x-forwarded-for` — the value the ALB appends.
This is sound only because the edge layer (below) is the sole ingress path: the
ALB overwrites/appends client-supplied forwarding headers, so direct client
spoofing of the first entry is not possible through the ALB path. If the origin
were ever directly reachable, a client could spoof the header — which is exactly
why the edge-layer residual matters.

## Honest residual: the edge layer is provisioned, not implemented here

This change is the **application layer** of the staging access-control design.
The complete control has an edge-layer half that requires provisioning and is
**not** claimed here:

- **Origin-reachability restriction**: the application origin should accept traffic
  only from the ALB/security-group path. If the origin is directly reachable, the
  application-layer gate can be bypassed entirely (including header spoofing as
  described above). This restriction lives in network provisioning (security
  groups / source filtering), outside the application artifact.
- **Indexer access at the edge**: the strongest noindex posture would also emit
  robots control at the edge so responses that never reach the application
  (cached error pages, edge-generated responses) still carry it. The application
  layer covers everything the application serves; edge-generated content is out
  of its reach.

These residuals are documented honestly rather than silently: the application
layer neither depends on the edge layer nor trusts it, and the edge layer's
provisioning is tracked as infrastructure work, not application code.

## Configuration reference

| Variable | Scope | Meaning |
|---|---|---|
| `APP_ENV` | deployment identity | `staging` activates both controls; any other value leaves the gate inert and noindex unemitted |
| `STAGING_ACCESS_ALLOWLIST` | staging runtime | comma-separated exact IPv4 or IPv4 CIDR entries; absent/empty denies everything except the health probe; `0.0.0.0/0` is the overt open decision |

## Verification

`tests/unit/staging-access-control.test.ts` pins the decision matrix: environment
binding exactness, fail-closed-on-unconfigured, probe exemption non-widening,
CIDR boundary behavior, malformed-input fail-closure, and header extraction.
