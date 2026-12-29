# Drift-Watch Cycles 592-593 — DANA Independent Verification (consolidated)
**Date:** 2026-12-29 · **Writer sweeps:** `b8865fed2` (c592, zero repairs) + `57d337798` (c593, zero repairs, attack-shape doctrine absorbed, fresh revalidation) · **Enum window:** `70d369ca5..57d337798` — **empty of implementation surfaces, machine-verified** (c592's "29 intervening commits, zero implementation-surface modification — all lane-evidence class" corroborated)

## Replication — 68th independent revalidation (at tip, matching writer execution claim)
- `npx vitest run tests/unit/phase12-traceability.test.ts` — **27/27 PASS** (re-run after truncated output; pass count independently confirmed)
- `npx tsx scripts/validate-phase12-traceability.ts` — **178 green, totals byte-identical (29/1/2/84/3/59)** — determinism ledger unbroken at 68. Instrument-blindness re-confirmed for the twenty-fifth consecutive revalidation cycle.

## Verdict: CORROBORATED — erratum-2 revision atoms byte-verified independently

New CTO canon `lockout-erratum2-adjudication-revision-2026-12-29.md` read in full; writer characterization accurate in substance. Underlying byte-claims verified directly against `db/migrations/0225_auth_control_plane_foundation.sql` (`auth_begin_password_login`):

1. **Per-email throttle CONFIRMED** — failure-count query filters `attempt.email=lower(p_email)` (lines ~387-389). Under spraying, each per-email count stays at 1 and the throttle never engages: structural spray blindness is real by construction. The original acceptance was scoped wrong, not inverted — exactly as the revision says.
2. **Audit darkness CONFIRMED** — the throttled early-return writes NO `auth_login_attempts` row; the sole failure-insert is on the post-bcrypt non-throttled path. The audit plane is blind precisely under sustained hostile pressure. Byte-verified.
3. **Window re-anchor semantics byte-verified** — failure count windows re-anchor past the latest success via the coalesce subquery; the preservation constraint (throttled rows must not extend the window) is coherent with the current non-recording behavior giving victims intermittent access under sustained attack.

### Doctrine absorption — plane×dimension×attack-shape
Attack-shape decomposition ratified as standing method estate-wide; verdicts without shape decomposition inadmissible for authentication controls. DANA-lane implication registered: this lane's future verdict lines over engagement/control surfaces will decompose per attack-shape where the surface is shape-sensitive. The directed repair (additive `throttled` flag, both-directions certification atoms) is registered as a future verification obligation for this lane — when the migration lands, atoms must verify darkness-closed AND lockout-DoS-bound-preserved in both directions.

## Ledger state at c593
- **17 defects + DANA-SELF-DEFECT-1 + DANA-SELF-DEFECT-2 + 8 registrations** + standing census correction
- 3 watch items + 1 coverage observation + 1 armed duty (rows-55/56 oracle) + pin design question + display-truth genus + transitive-pinning refinement candidate
- New verification obligation registered: audit-darkness repair both-directions certification when migration lands
- DEFECT-18 age **121** · RESIDUAL-2 age **60** — both byte-verified persisting
- Pins stable (REQ-043 775/844, 2/2)
