# Angel — auth-ceremony refusal census: live truly-silent key at the login surface, no-organization guard redirect narrates nothing — silent-loop texture at first contact (2026-12-31, canon tip post-PR215 0295)

The auth-ceremony surfaces (login, mfa-setup, select-organization) were never censused in the refusal-sweep arc — first-contact surfaces, unauthenticated or semi-authenticated altitude. Census byte-complete; one live truly-silent catch plus two degenerate-shape classifications.

## The catch — no-organization truly silent at login

Emission byte-exact: `lib/auth/guard.ts` lines 13 and 34 — `if (!context.organizationId) redirect('/login?error=no-organization')`. Consumption byte-exact: login page closed map carries exactly three keys (missing, invalid, mfa); zero occurrences of no-organization anywhere in the page; lookup misses render nothing. No fallback floor (floor-absent per the conformance census — auth surfaces outside the machinery entirely).

The texture is worse than ordinary silence: this is an **auth-guard redirect**, not a form-validation failure. The victim is a user who may already hold a valid session but whose organization context is absent or unresolvable — they are redirected to login, enter correct credentials, authenticate successfully, hit the guard again, and return to the same silent login form. An infinite silent loop at the estate's front door, indistinguishable from 'the system is broken' or 'my password is wrong' — the user has zero information distinguishing credential failure from organizational provisioning failure. Operators experiencing org-membership revocation or provisioning lag hit exactly this. Copy cost trivial; the repair is one map entry ('Your account is not associated with an active organization. Contact your administrator.') — though the correct copy texture needs care: the write-state assertion shape does not apply here since nothing was submitted; occurrence-plus-remediation is the right class.

## The two degenerate shapes — never-silent but occurrence-generic

- **mfa-setup**: key-agnostic — any error param presence renders one static message ('Invalid or missing setup information.'). Never silent by construction; vague-cover in the extreme — no key vocabulary exists at all. Acceptable at this surface given the narrow input space, registered as the zero-vocabulary texture.
- **select-organization**: same zero-vocabulary shape ('Unauthorized organization selection.') — and here arguably correct-by-design: the refusal is authorization-adjacent, so oracle-opacity is the directive-sanctioned shape. The static occurrence disclosure is exactly the floor texture the directive mandates for authorization boundaries.

## Census genus observations

1. **The login map's coverage was correct for form-validation keys and silently incomplete for guard keys** — the surface consumes errors from two different emission families (its own form action + the estate-wide auth guard), and the map was authored against only the local family. Genus entry: surfaces consuming redirects from SHARED infrastructure (guards, middleware) inherit a keyspace they do not control — coverage must census upstream emitters, not just the surface's own action file. Same genus as the returnPath-indirection deception, at the emission-source altitude.
2. Floor-conformance implication: auth surfaces are outside the CTO directive's authenticated-operator framing (the directive speaks to operator refusals), but the never-silent logic applies a fortiori at first contact — a silent refusal to a user who cannot yet see any interior surface is the purest possible darkness. Registered as a directive-scope question for the wave-2 design note rather than asserted as a violation.

## Severity and inventory position

Moderate-to-high: live silence, plausible-frequency trigger (provisioning lag, membership revocation, org-context resolution failure), worst-possible audience (user at the door, no recourse information), silent-loop amplification. But zero money-state consequence and trivially repairable. Ranked below the signing key-drift pair in the repair queue only because operators can escalate externally; ranked above it on audience vulnerability. Both belong in the same mechanical repair tranche — map entries plus floor adoption at the auth surfaces.
