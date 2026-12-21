# CF-N4 s2 repair verification — surface-input generalization machine-verified
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** independent verification of b3c5fd5f (ratification precondition — CF-N4 s2 semantics)

## Repair semantics measured on canon bytes
`domStructuralSnapshot` generalized: `ceremonyInputPresent: !!(ceremonyInput || off)` where `off = sel ? document.querySelector(sel) : null` — the offending input itself now satisfies surface-presence when the ceremony enumeration (signatureIntent/declineReason/reason) misses. CF-N4's detail-page begin-form keys on `packageIntent` — previously unmeasurable (vacuously absent), now measurable. `off` is properly defined before use; no runtime hazard.

## Direction analysis — vacuity closure, never weakening
- Before: on the CF-N4 surface the presence measurement was structurally always-false — a measurement incapacity, meaning the resubmission-surface structural comparison had a vacuous atom.
- After: presence-of-offending satisfies the same semantic (the offending input IS the surface's critical control — documented in-comment honestly). The controlled-feedback verdict continues to rest on the aria-invalid/describedby/alert/adjacent-feedback atoms, which are unchanged.
- False-green direction checked: the generalization cannot manufacture green — it makes a previously-blind atom measurable; the feedback atoms still must measure affirmatively. Correct direction, exactly the ESN-1 polarity lesson applied.

## Verdict
CF-N4 s2 repair machine-verified correct-direction vacuity closure. Both ratification instrument preconditions (witness repair 0625fb89 + CF-N4 s2 b3c5fd5f) now independently verified in canon. Remaining arrangement-time verification: overlay hash-binding when the manifest materializes.
