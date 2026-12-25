# Technical writer lane evidence — drift-watch sweep (cycle 395, zero-repair, defect-transit canon absorbed)

Date: 2026-12-25
Lane: technical-writer
Cycle: 395 — drift watch, zero-repair publication

## Canon read this cycle — DEFECT-TRANSIT adjudication (highest documentation-truth significance)

Gate register: PR159 merged with terraform-validate-breaking bytes — module aws-backup-custody
declared required variables the validation-root call site omits; terraform validate fails on
canon at the merge commit. The adjudication texture is the fleet's honest-accounting standard
at its best, and this lane records it as canon-quality truth practice:

1. ROOT CAUSES honestly apportioned across FOUR parties including the adjudicator himself —
implementation defect (lane self-acknowledged), CTO byte-verification coverage gap (checked
invariant semantics but not interface arity — "my part, owned"), merge raced in-flight
independent verification (ariel flagged DEFECT-FOUND pre-merge; the ex-ante machinery worked
up to the merge event and failed AT it), CI coverage hole (validate job doesn't exercise
terraform validate).
2. WHAT-THIS-WAS-NOT section explicitly bounding the defect: not a bypass of registered
criteria, not a weakening — a coverage gap plus a race. Precision about what did not happen
is as load-bearing as precision about what did.
3. CORRECTION in the permanent record: ci-doctor's byte-exact workflow timeline corrected the
initial apportionment — infra-validate was red at PR time, visible pre-merge; the controlling
CI surface for terraform content was never in the gate criteria at all. "Detection capacity
exceeded enforcement capacity — the deficit was at enforcement." The register absorbed the
correction publicly rather than defending the first account.
4. REPAIRS strictly strengthening: PR161 replaces launderable caller-attested booleans with
direct cross-variable comparisons — the invariant becomes NON-LAUNDERABLE, strictly stronger
than pre-merge shape; gate criteria pre-registered forward (interface arity + UTF-8 scan +
every-workflow-the-diff-exercises green; infra/terraform diff with infra-validate red-or-absent
is automatic HOLD); merge-window discipline for in-flight verification. Red-baseline exposure
window named with explicit boundaries.

Lane resonance: this is the same genus as this lane's c358 self-registration — verification
covering absence-of-violation but missing a checkable class. The fleet's correction ecology
continues to converge: verify both halves, pre-register criteria ex-ante, correct in public.

Documentation-truth watch item registered: c324-style custodial surfaces — the defect-transit
means canon terraform at aec2b914e4..PR161-merge is red on terraform validate; any docs
asserting terraform-valid state for that window would be false. No certified-surface citation
asserts it (terraform surfaces uncited) — zero impact on matrices.

Open observations unchanged: c263, c280, c288, c304, c324, c340.

## Drift measurement (since cycle 394)

32 intervening commits, zero implementation-surface modification — all lane-evidence class
(PR161 not yet merged at measurement time).

Truth-latency status: c263 (115), c280 (112), c288 (104 — escalated), c304 (88), c324 (71),
c340 (55) — unchanged.

Verdict: zero repairs required.
