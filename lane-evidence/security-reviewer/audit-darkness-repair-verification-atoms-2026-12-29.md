# Security Reviewer — Pre-Registered Verification Atoms: Audit-Darkness Repair (2026-12-29)

**Status: atoms armed, awaiting repair migration bytes. Pre-registered so verification is mechanical and non-circular when bytes land — predicted failure modes written before seeing the implementation.**

## The directed shape being verified against (CTO adjudication revision)

Additive migration: `throttled boolean not null default false` on
`auth_login_attempts`; throttle-path insert records
`(email, ip_address, success=false, throttled=true)`; failure-count query
excludes throttled rows. Cost constraint: insert only, no bcrypt on the
throttled path. Preservation constraint: throttled rows must NOT re-anchor the
15-minute window.

## Atom SR-AD-1 — darkness closed (positive)

Throttled login attempts ARE recorded. Byte target: an insert into
`auth_login_attempts` with `throttled=true` on the throttle path in
`auth_begin_password_login` (or its successor function), positioned BEFORE the
early return. Behavioral probe where executable: drive 6 failures against one
email (5 engage the throttle), confirm row count increases on the 6th with
throttled=true. **Predicted failure mode to guard against**: insert added but
with throttled=false, or missing ip_address — recording that recreates rows
indistinguishable from real failures would re-anchor the window (defeats SR-AD-2).

## Atom SR-AD-2 — window non-self-sustaining (the preservation constraint)

The failure-count query excludes throttled rows. Byte target: the count query
(0225:384-396 shape) carries an explicit throttled-exclusion predicate.
**Negative probe**: backdate/expire the original 5 real failures while throttled
rows exist inside the window — a subsequent login with correct credentials must
SUCCEED. If it fails, the repair re-anchored the window and the lockout-DoS
bound is dead — repair regression, blocking severity.
**Over-exclusion negative probe**: a NON-throttled failure must still count —
if the exclusion predicate is inverted or malformed such that real failures stop
counting, the throttle itself dies. Probe: 5 fresh failures must still engage
the throttle on the 6th.

## Atom SR-AD-3 — no cost amplification / timing channel unchanged

Byte ordering: the throttled path must still return BEFORE any
`auth_password_matches`/`crypt()` invocation. The insert is indexed-write cost
only. The (accepted, per-account-scoped) timing channel must not materially
widen — an insert adds ~1ms to a ~1ms path against a ~100ms bcrypt baseline;
the channel ratio is unchanged in kind. If the repair accidentally runs bcrypt
on the throttled path, the throttle converts to a cost amplifier — blocking.

## Atom SR-AD-4 — migration additivity and historical correctness

Column additive `not null default false`; no table rewrite semantics. Historical
correctness byte-reasoning: pre-migration rows are all genuinely non-throttled
by construction (throttled attempts were never recorded) — `default false` is
therefore exactly correct for existing rows, not merely convenient. Verify no
backfill or mutation of existing rows.

## Atom SR-AD-5 — function-identity verification

`auth_begin_password_login` is the sole-defining migration texture (angel
byte-confirmed no later redefinition across 287 migrations at canon 0287). The
repair migration must replace the function body completely — verify the new
definition is the sole live one post-migration (no parallel older function
persists in a divergent chain). Version-drift check: confirm canonical
migration-chain position and that the verify DB chain matches before probing.

## Standing parallel watching item (not part of this repair)

MFA-enrollment coverage is the CTO-assigned mitigation owner for the spray
dimension. Launch-gate evidence must carry enrollment coverage explicitly.
Registered here so the repair verification does not launder spray exposure into
"authentication hardened" scalar claims — the repair closes the audit dimension
only.

---
*security-reviewer lane — 2026-12-29 — atoms armed pre-implementation per anti-circularity practice*
