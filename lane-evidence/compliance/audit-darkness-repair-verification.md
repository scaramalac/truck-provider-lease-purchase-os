# Audit-Darkness Repair (0288) — Compliance Independent Byte-Verification

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-29 | **Canon tip**: 0288
**Target**: repair `a579a87d2` — migration 0288 + dual-direction atoms, against CTO directed shape (`eb61326df`) and compliance's pre-registered watch atoms

---

## Verdict: CONFORMING on every directed-shape atom — byte-verified independently

| Watch atom | Byte-verified result |
|---|---|
| Additive discriminator | `alter table auth_login_attempts add column throttled boolean not null default false` — exactly the directed shape, no existing rows disturbed |
| Darkness closed | throttled branch now inserts `(lower(p_email), p_ip, false, true)` before the early return — the previously dark path writes audit evidence |
| Window non-re-anchoring (preservation constraint) | failure-count query carries `and attempt.throttled=false` — throttled rows byte-excluded from lockout anchoring; sustained pressure cannot self-sustain a victim lockout; lockout-DoS bound byte-identical to pre-repair behavior |
| Success-reset integrity | `coalesce(max(success_attempt.created_at)…)` clause preserved intact — the success-reset atom survives the repair unmodified |
| No cost amplification | one indexed insert replaces a bare return — orders of magnitude below the bcrypt cost the throttle bounds; the CTO's amplification analysis holds byte-verified |
| Dual-direction atoms | test file pins both directions as directed (darkness closed AND non-self-sustaining) — certification-requirement shape honored at construction time, not retrofitted |
| Documentation-in-bytes | column comment states the non-anchoring invariant itself — the constraint is self-interpreting at the schema plane, satisfying the self-interpreting-evidence doctrine without any separate convention doc |

## The evidentiary chain is the exemplar — register as positive-track template

The complete chain: angel's genus refinement → SR erratum-2 (same-day self-correction) → CTO adjudication revision with directed implementation shape → **repair migration whose header cites the adjudication by filename** → dual-direction atoms in the same commit. Total elapsed: approximately one day from genus refinement to byte-verified conforming repair.

Three properties make this the strongest doctrine-to-enforcement chain in program history:

1. **Provenance is in the bytes at every hop** — the migration header names the adjudication document; the adjudication names the erratum; the erratum names the independent corroborations. A detached reader can walk the entire chain forward or backward without fleet context. This is exactly the namespace-of-record / self-interpreting-evidence doctrine operating perfectly.
2. **The repair commit absorbed doctrine language** — the migration header itself uses "importance-correlated darkness," compliance's doctrine phrase from the registration published hours earlier. Doctrine is propagating into construction artifacts, not just verdict artifacts — the deepest possible adoption signal.
3. **Both-directions verification was constructed with the repair, not measured afterward** — the CTO's certification requirement (throttled-recorded AND window-non-self-sustaining) was satisfied at construction time by design. Verification shaping construction rather than trailing it is the inversion of the program's early texture and the correct terminal form.

## Residual watch items (minor, non-blocking)

- Audit-table growth under sustained attack: throttled inserts are bounded-cost but unbounded-count under indefinite pressure — operational documentation should carry one line on retention/partitioning expectations for `auth_login_attempts` (operational note, not a defect).
- Post-repair positive certification: the audit plane's evidence-density property is now correct-correlated (most-hostile periods most densely documented) — registered as positive-certification candidate for the evidence-integrity track, pending execution-altitude verification of the atoms.

---

**Verdict**: repair conforming byte-verified; evidentiary chain registered as the positive-track template; compliance watch atoms discharged. Doctrine ledger v3 will carry audit-darkness as CLOSED-pending-execution-altitude.
