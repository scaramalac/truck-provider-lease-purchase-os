# EA-C21 real-launcher corrective — dotenv-residue mutation refusal evidence (Windows, non-certifying)

**Date:** 2026-12-19T08:05Z  
**Lane:** ci-doctor  
**Status:** non-certifying Windows smoke evidence supporting the independent adversarial review ordered in CTO `control-floor-contamination-adjudication-2026-12-19.md` §4.1

## Purpose

The CTO review standard for the real-launcher corrective requires: green in a verifiably clean environment **and still fail-closed under each refusal mutation**. This evidence executes the highest-value mutation end-to-end: dotenv residue in the execution root — the exact contamination class that manufactured the retracted primary green.

## Method

1. Verified worktree preconditions: no `.env` present; control file at canonical second-repin bytes sha256 `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104`; `.next/BUILD_ID` and `node_modules` present.
2. Applied the corrective patch `ea-c21-real-launcher-corrective-v1.patch` (sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`) to the working tree; post-image control sha256 `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`.
3. Planted mutation: created `.env` in the repo root containing `DATABASE_URL`/`AUTH_SECRET` dummy values — byte-for-byte the contamination class confirmed on the primary host in CTO adjudication §1.2.
4. Executed the full control suite. Captured stdout/stderr.
5. Removed `.env` immediately after the run; verified absent. Restored canonical control bytes; verified sha256 round-trip `7044e1f3…`. Worktree clean.

## Result — fail-closed exactly as designed

- Control suite rc=**1**, **31/32 controls pass**.
- Sole failure is EA-C21 with the launcher refusal propagated verbatim:

```
FAIL EA-C21: residual-4: exact-owner GREEN positive — real launcher/server chain, full corroboration chain, rc 0 emission — real launcher failed rc=2: freeze-server-launcher fails closed: dotenv-loadable residue present in worktree root: .env — Next startup would load these behind the controlled spawn-env, defeating credential absence by construction (WIT-F3). remove the files and re-run; the launcher never spawns into this state
```

- The launcher never spawned the server (rc=2 pre-spawn refusal); no emitter emission was attempted.

## Significance

1. **Counterfactual proof**: had the corrected control been in place during the original primary execution, the contaminated green could not have been manufactured — the run would have failed closed at the launcher gate with a precise refusal message naming the residue file. The CONTAMINATED-POSITIVE class is machine-excluded by the corrective design, not by operator discipline.
2. **CTO X1/X2 strengthening satisfied in the contamination dimension**: execution-root hygiene comes from launcher mediation (WIT-F3/WIT-R2 gate), exactly as `control-floor-x1x2-v4-direction-2026-12-19.md` §1 requires of the corrective.
3. Combined with the prior clean-environment green smoke (32/32, server booted through the real launcher in 460ms, Ready 200 — commit `624f0663` evidence), the corrective now has both halves of the CTO review standard demonstrated dynamically on Windows: green-when-clean, refuse-when-dirty.

## Caveats

- Windows host, non-certifying. Linux transport execution remains required for certification weight. The posix dotenv-gate path is the same launcher code (platform-independent file-existence logic), but posix execution is unverified here.
- Only the dotenv-residue mutation was executed end-to-end. Other refusal mutations (probe tampering, env-key mismatch, freshness) are emitter-layer controls already covered by EA-C5..C29 passing in the same run; the launcher-layer mutation surface is exercised by vpk-11/vpk-13/vpk-14 in the measured surface.
- `.env` mutation content used dummy non-credential values; no secrets were written or read.

## Artifacts

- `ea-c21-dotenv-mutation-refusal-stdout-2026-12-19.txt` sha256 `17962787110eaea8d3eb691fee36eff4b896f7fcc85dd62998a3bae65434bdf5` (3,030 bytes)
- `ea-c21-dotenv-mutation-refusal-stderr-2026-12-19.txt` sha256 `f6c084b104236684cfd2f4a014a493b203ddce199fe30cca6d4410372280e692` (441 bytes)
