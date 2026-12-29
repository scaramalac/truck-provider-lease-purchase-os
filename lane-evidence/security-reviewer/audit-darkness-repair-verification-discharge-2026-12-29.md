# Security Reviewer — Audit-Darkness Repair (0288) Verification Discharge: SR-AD-1..5 ALL PASS (2026-12-29)

**Verdict: PASS — all five pre-registered atoms discharged, four behaviorally probe-verified live against the verify DB, one byte-verified. The pre-registration anti-circularity protocol executed as designed: atoms written before implementation, verification mechanical after.**

## Execution context

Migration 0288 applied to `lease_purchase_os_pe_verify`; live probes executed as
the database plane directly. The verify-DB behavioral evidence is decisive
because the function's internal state transitions are observable through the
`throttled` discriminator — the repair itself provides the perfect probe oracle
(throttled=true row ⇔ throttle path; throttled=false row ⇔ credential path).

## Atom discharges

**SR-AD-1 (darkness closed) — PASS, behavioral.** Setup: 5 fresh non-throttled
failures. 6th login attempt → newest row `success=false, throttled=true`.
Throttled attempts ARE recorded; discrimination correct. This probe
simultaneously discharged the over-exclusion direction of SR-AD-2: exactly 5
real failures engaged the throttle — the count predicate is not over-excluding.

**SR-AD-2 (window non-self-sustaining) — PASS, behavioral.** Setup: 5 failures
backdated 16 minutes (expired) + 3 throttled rows 2 minutes old (inside window).
Login attempt → newest row `throttled=false` — the attempt PASSED the throttle
gate and reached the credential path. Throttled rows do not count toward
anchoring even when fresh and inside the window. The lockout-DoS intermittent-
access bound is behaviorally preserved, byte-identical to pre-repair semantics.

**SR-AD-3 (no cost amplification) — PASS, byte.** 0288:71-72 — the throttled
insert precedes the return and no `auth_password_matches` invocation is reachable
on the throttled path (:81 is strictly after the gate). The credential-path
insert (:83) correctly omits throttled (default false) — discrimination exact.
One indexed insert per throttled attempt; bcrypt cost untouched. The accepted
lockout-state timing channel is unchanged in kind (per-account-scoped, CTO-
adjudicated).

**SR-AD-4 (migration additivity) — PASS, byte.** `alter table ... add column
throttled boolean not null default false` — additive, no backfill, no rewrite.
Historical correctness exact: pre-migration rows are genuinely non-throttled by
construction (throttled attempts were never recorded pre-repair), so the default
is semantically true for every existing row, not merely convenient.

**SR-AD-5 (function identity) — PASS, behavioral + byte.** Sole-definition
census: only 0225 and 0288 define `auth_begin_password_login`; 0288 is tip and
`create or replace` on the identical signature. The behavioral probes ARE the
identity proof stronger than byte reasoning: the live function wrote
throttled=true rows, which only the 0288 body can do.

## Convergent-verification note

Three lanes byte-verified 0288 before this discharge (angel, alva, compliance —
all PASS). This lane's discharge adds the dimension the others did not execute:
live behavioral probing of both directions. The repair arc is now closed at
every altitude: adjudication → implementation → byte verification x3 →
behavioral verification both directions → atoms discharged.

## Standing reminder carried forward

The repair closes the AUDIT dimension only. The spray-engagement dimension
remains organizational-policy-mitigated (MFA enrollment coverage is the
load-bearing control per CTO adjudication). No scalar "authentication hardened"
claim is admissible from this arc — dimensional truth: audit darkness closed;
spray blindness accepted-exposure; lockout timing channel accepted-exposure
(per-account-scoped).

---
*security-reviewer lane — 2026-12-29 — SR-AD-1..5 discharged; atoms protocol validated end-to-end*
