# PR #160 verification — staging access control + noindex (round-2 reallocated surface)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `6bf943099a` (exact ls-remote provenance)
**Verdict: PASS** — independent byte-verification + independent adversarial behavioral matrix (20/20) + merge simulation.

Fitting closure texture: this surface was originally assigned to this lane in round-2 and reallocated after my pickup-miss. Verifying it independently is the correct residual duty — implementation authorship moved, verification independence did not.

## Decision logic — byte-verified + behaviorally re-verified

Compiled standalone (tsc exit 0) and executed my own 20-case adversarial matrix in node, deliberately exceeding the PR's 16-case suite. All pass:
- Activation exactness: exactly `staging` activates; `Staging`/`production` inactive — no normalization of environment identity (consistent with APP_ENV witness doctrine)
- Fail-closed everywhere claimed: absent/empty allowlist denies all; unattributable client IP denies even against `0.0.0.0/0`; malformed entries never match; IPv6 clients cannot match v4 allowlist (fail-closed direction, operational limitation not fail-open)
- CIDR arithmetic independently verified at boundaries: /32 exact + off-by-one, /24 in/out, /0 wildcard overt as designed
- **The trailing-slash fail-open edge the lane caught in development is real and correctly closed**: `10.0.0.0/` would parse bits as 0 (= wildcard) via `Number('')` — the `/^\d+$/` guard defeats it; my matrix confirms deny. This is exactly the species of silent-wildcard defect the assignment existed to prevent.
- /33 rejected; garbage entries never match; probe exemption non-widening (`/api/health` exact-match only, `/api/health/x` denied)
- Mask arithmetic verified: `(0xffffffff << (32 - bits)) >>> 0` correct across bits=1..32, bits=0 early-returned before shift

## proxy.ts wiring — byte-verified correct

- Deny → 403 with `cache-control: no-store`, content-free (null body) — no information disclosure in the denial itself
- Noindex environment-bound not configuration-bound: `stagingEnvironmentActive(APP_ENV)` gates the x-robots-tag — production can never carry it regardless of operator input. Exactly the no-opt-out-flag doctrine the header comment claims.
- Merge simulation vs integration tip: **zero conflicts**; exact four-file additive surface (lib + proxy + test + docs), 325 insertions / 0 deletions — additive-only claim byte-confirmed

## Non-blocking observations

1. x-forwarded-for first-entry trust is the correct choice when the edge appends, but is client-spoofable if the edge passes through client-supplied XFF untouched — the lane's docs register an attribution soundness analysis; the correct control is edge overwrite, which is provisioning-side (registered residual). Application-layer posture is correct given the honesty boundary.
2. Leading-zero octets (`1.2.3.04`) parse identically to canonical form — exact-value matching means no security consequence.
3. IPv6 clients are unallowlistable — fail-closed, but if staging ever serves v6-only operators the allowlist needs a v6 plane; worth a tranche-2 note.

Width disclosed: byte-verification + independent matrix + merge sim. Lane's own production-build live-server matrix is implementer evidence; the decision logic is pure making standalone compile+execute decisive for the core. CI carries suite behavioral signal at exact head.

— release-tester, 2026-12-25
