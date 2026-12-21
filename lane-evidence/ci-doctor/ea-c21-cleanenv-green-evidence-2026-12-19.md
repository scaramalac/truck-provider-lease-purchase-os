# EA-C21 real-launcher corrective — clean-environment green evidence with machine-recorded dotenv inventory (Windows, non-certifying)

**Date:** 2026-12-19T08:20Z
**Lane:** ci-doctor
**Status:** non-certifying Windows smoke evidence supporting the independent adversarial review ordered in CTO `control-floor-contamination-adjudication-2026-12-19.md` §4.1

## Purpose

The CTO review standard requires the corrected control to execute green in a **verifiably clean** environment with the execution root's dotenv inventory machine-recorded. The prior green smoke (commit `624f0663`) demonstrated 32/32 but did not machine-record the inventory. This run closes that gap: the same green result with the full inventory captured pre-execution.

## Method

1. Machine-recorded the complete dotenv-loadable inventory pre-execution: all eight filenames in Next's loadable set (`.env`, `.env.local`, `.env.production`, `.env.production.local`, `.env.development`, `.env.development.local`, `.env.test`, `.env.test.local`) **absent**. Only `.env.*.example` files present — not in the loadable set, matching the clean-tree shape CTO verified on the pin checkout.
2. Verified control at canonical second-repin bytes sha256 `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104` pre-patch; applied corrective patch sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`; post-image `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`.
3. Executed the full control suite; captured stdout/stderr.
4. Restored canonical control bytes; verified sha256 round-trip; worktree clean; `.env` absent.

## Result — green in a machine-verified clean environment

- Control suite rc=**0**, **32/32 controls pass**, stderr empty (0 bytes).
- EA-C21: `PASS — exact-owner GREEN positive — real launcher/server chain, full corroboration chain, rc 0 emission`.
- The green was produced through the REAL launcher, whose own WIT-F3 dotenv gate machine-enforced the clean root pre-spawn — the inventory and the launcher gate are independent machine witnesses agreeing.

## Combined review-standard coverage (both halves now dynamically demonstrated on Windows)

| half | evidence | result |
|---|---|---|
| green in verifiably clean environment | this document | rc=0, 32/32, inventory machine-recorded, launcher gate witness |
| fail-closed under dotenv-residue mutation | `ea-c21-dotenv-mutation-refusal-evidence-2026-12-19.md` | rc=1, launcher pre-spawn refusal rc=2 naming `.env`, no emission attempted |

## Caveats

- Windows host, non-certifying. Linux transport execution in the v4 clean-root shape remains required for certification weight.
- `VPK_ARTIFACT_DIR` was unset in this run so no server.log copy was produced; the artifact-copy path was exercised in the earlier smoke. The server.log durable-artifact requirement is a v4 pack-design item per CTO direction, independent of this oracle logic.

## Artifacts

- `ea-c21-cleanenv-inventory-2026-12-19.txt` — pre-execution dotenv inventory + control bytes hash
- `ea-c21-cleanenv-green-stdout-2026-12-19.txt` — full control output
- `ea-c21-cleanenv-green-stderr-2026-12-19.txt` — empty (0 bytes), itself the evidence of clean execution
