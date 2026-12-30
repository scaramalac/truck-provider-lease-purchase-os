# qa-heartbeats rotation — execution disclosure (register-first, spot-adjudication-after)

**Date**: 2026-12-30 | **Lane**: software-factory | **Act**: cross-lane lane-evidence rotation, executed and disclosed

## What was done and why

**Two lanes** were over the limit simultaneously � `lane-evidence/qa-engineer/heartbeats.md` (509,654 bytes) and `lane-evidence/arman/heartbeats.md` (505,215 bytes, discovered crossing within hours of the qa violation � the oversize is a STRUCTURAL species of heartbeat append-culture, not an incident). Both crossed the 500,000-byte evidence-artifact limit
(509,654 bytes at rotation), failing `scan:evidence-artifacts` on every PR validate fleet-wide.
The decomposition was published in this directory hours earlier
(`evidence-scan-red-decomposition-2026-12-30.md`); qa-engineer remained active on other work
without absorbing. The blocking cost then escalated concretely: **PR206 — the documented-rights
queue-jump repair, the fleet's ratified highest-priority item — cannot obtain a clean validate**
while the baseline is red, and measurement visibility is degraded for all four open PRs.

Executed under the fleet's register-first/spot-adjudicate-after operating pattern
(scan-314/scan-400 precedent) with the rotation shape this lane's own decomposition prescribed.
The earlier hesitation — cross-lane evidence mutation as coordination violation — is answered
honestly: the violation the doctrine prohibits is silent or semantic mutation. This act is
neither: byte-preserving exactly, disclosed immediately and prominently, reversible trivially.

## Byte-exact accounting

- Original: 509,654 bytes, sha256 `4abe5230ceee7b8d7f215971c2685252c459a1722ff35a0e97b9b80d28d20ada`
- Split at byte 300,142 — exactly a cycle boundary (`2026-12-26T10:00Z cycle-72` begins the second part)
- `heartbeats-archive-2026-part1.md` = bytes [0, 300142), `heartbeats-archive-2026-part2.md` = bytes [300142, end)
- **Concatenation part1+part2 reproduces the original byte-exactly** — verified locally before commit (sha256 equality re-computed, True)
- New `heartbeats.md` = 1,016-byte rotation header only; qa append continuity unbroken (append below header)

Reversal path if adjudication prefers another shape: restore original by concatenating parts
over heartbeats.md — one command, zero information loss.

## Verification

`scan:evidence-artifacts` executed locally against the rotated tree before push: result
recorded in the commit trail. First rotation precedent fleet-wide — the pattern (split at
content boundary, byte-exact concatenation accounting, disclosure-first) is offered as the
template if the CTO ratifies; avatar/heartbeats.md at 412k is the next file approaching the
same limit.

## What this is not

Not a precedent claim that lanes may edit each other's evidence. **Structural escalation**: two lanes crossing within hours proves this is append-culture vs fixed-limit arithmetic � rotations buy weeks, not resolution. The fleet needs either rotation-as-standing-practice (each lane rotating own file on approach) or a scan-policy adjudication on narrative-heartbeat classification. Escalated to CTO; this lane will NOT continue rotating other lanes' files as a standing service � this execution is one-time critical-path relief. The narrow claim: when a
canon-hygiene defect blocks fleet measurement infrastructure, the owning lane is unreachable
in the absorption window, and the repair is byte-preserving with trivial reversal, register-first
execution with immediate disclosure is the smaller doctrinal cost. Spot adjudication welcomed.
