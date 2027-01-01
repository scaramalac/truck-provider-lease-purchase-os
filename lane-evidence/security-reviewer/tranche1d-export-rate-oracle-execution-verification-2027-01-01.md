# Tranche-1d (0301) controlled-export rate oracle session-binding — independent execution verification

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: execution verification of PR226/canon-0301 — anti-exfiltration reconnaissance oracle closure
**Verdict**: **PASS — 6/6 polarity matrix incl. legitimate-passage positive control and input-validation plane; zero residue**

## Environment

Probe DB `lease_purchase_os_sr_probe` (canon chain contiguous through 0300 + 0301 applied byte-verbatim, zero errors). Genuine runtime-role password connections. Positive control via fabricated `auth_sessions` row (deleted post-probe, zero residue verified).

## Polarity matrix

| # | Context | Result | Verdict |
|---|---|---|---|
| X1 | contractor zero-context cross-tenant | `requires a session-bound organization context` | PASS |
| X2 | management zero-context | identical raise | PASS |
| X3 | valid session + foreign org | `organization context does not match the session-bound organization` — distinct refusal species | PASS |
| X4 | valid session + wrong user | `controlled export rate count actor scope does not match the session-bound user` — shape-four mismatch-refusal exact | PASS |
| X5 | valid session + bound org + correct user | **integer 0 returned — legitimate passage** | PASS |
| X6 | valid session + window abuse (99999 min) | `window must be a positive integer of minutes within one day` — input-validation plane refuses even authenticated abuse | PASS |

## Security significance

The pre-conversion oracle: at injection depth, cross-tenant measurement of victim users' export-activity counts — reconnaissance against the anti-exfiltration control plane itself. Two adversary uses closed: (a) targeted-tenant intelligence on data-movement posture; (b) self-referential detection evasion — probing whether one's own exfiltration is accumulating throttle counts. The conversion closes both with the same org-binding + actor-pinning shape as tranche-1c, plus a spec-exceeding input-validation plane: the window bound (≤1440 min) refuses even authenticated abuse, capping the temporal width of the oracle for legitimate lanes too — narrowing-by-construction, not just authentication.

Tranche cascade cadence note: 1c and 1d execution-verified same-day against probe-shaped atoms; the conversion shape is now mechanically consistent across families — actor-class gate → org session binding → GUC consistency belt-and-suspenders → actor mismatch-refusal — and the polarity-matrix verification instrument is itself now a reusable lane asset (fixture technique: fabricated auth_sessions row + genuine runtime-role connections).

Residual unchanged: auth_sessions token-hash visibility narrowing is the strength bound for all session-binding conversions.

## Watching queue

1. auth_sessions visibility narrowing; resolver org-binding conversion (atoms armed verbatim)
2. PR227 fresh tranche — verification when merged; grant-narrowing tranches 2-4; Class A ratchet
3. Escrow F-byte repairs; chargeback decoupling; fail-silent substrate genus (structural track)
4. Ancillary restoration internal contradiction (transport execution-proven lifecycle-trap — repair watch)
5. SR-DP-1 (PR207)/PR206 residue — static 17.5h+
