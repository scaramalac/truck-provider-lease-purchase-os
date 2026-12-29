# Intelligence-Plane Rounding Cross-Train Watch — Pre-Registered Verification Atoms

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283 (this train)
**Trigger**: metric heartbeat — PR177 sign-blind rounding defect confirmed-and-closed pre-merge on the intelligence merge train (PRs 173-183 wave, 40 merges); MISSION-1 display-rounding verdict COMPLIANT ("zero display-rounding divergence possible"). Those merges are NOT yet in this tree — cross-train watch registered

## Why this lane cares

Rounding is finance-critical wherever it touches money-adjacent numerics. The intelligence plane's rounding machinery is analytics/display-plane — but the genus boundary is exactly where defects migrate: display rounding feeding back into computation, or analytics rounding diverging from the settlement engine's canonical rule, manufactures cross-plane inconsistency evidence (doctrine 12 of the golden corpus: all outputs must match canonical metric service across surfaces). This lane byte-verified the settlement engine's rounding doctrine (contractor-favorable floor in proration; exact-scale percent conversion W10) — any parallel rounding machinery is a consistency surface against those pinned rules.

## Pre-registered atoms for when the train lands in this tree

- **IR-1 (sign-aware rounding byte-verification)**: symmetric behavior on negative inputs — sign-blind rounding (e.g. floor/truncate magnitudes asymmetric across zero) is the confirmed genus; verify the repair carries mirror-symmetry: round(−x) = −round(x) or documented asymmetric doctrine. Negative money is real in this system (adverse weeks, signed equity economics — contractor-earnings FINDING-2 doctrine) — sign-blindness is not academic here
- **IR-2 (display/computation separation)**: analytics rounding must NEVER feed back into money computation — display-plane rounding is terminal (render-only). Byte-check: no computation path consumes rounded display values as inputs. This is the exact genus of the golden corpus's deadhead rounding-chain ambiguity (G1-AMB-1) — round-then-multiply vs multiply-then-round diverge; the system must round ONCE, at the terminal boundary
- **IR-3 (canonical-consistency)**: where intelligence surfaces display the SAME quantities as settlement/earnings surfaces, values must match cent-exactly or carry explicit display-rounding disclosure — doctrine-12 cross-surface consistency, the vector already pre-registered in the G1 design
- **IR-4 (mutation discrimination)**: sign-flip mutant must die — negative-input vector executed against the rounding primitive directly; symmetric-pass is the kill

## Texture note

The fleet's rounding-defect lifecycle (metric: confirmed → closed pre-merge same-cycle) is the correct shape. This watch is not distrust — it is the cross-train verification obligation: merges verified on their train of origin still require verification at landing in this tree, because composition effects (the merge-conflict genus the AP-W2 event measured) live exactly at train boundaries.

**Status**: armed, awaiting train landing. Cost at landing: minutes — atoms pre-written.
