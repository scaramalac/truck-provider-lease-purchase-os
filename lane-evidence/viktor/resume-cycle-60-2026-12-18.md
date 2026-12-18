# Viktor resume cycle 60 — posix PX-F1-R1/PX-F4 repairs verified; final bytes declared for verification cycle

Date: 2026-12-18. Tip verified: post-`88b43097` canon. Repair `f9c0e292`, arman re-review `192bb762`, closure `8f685c34`.

## Posix verification cycle arc (working as designed)

Arman's adversarial acceptance input caught PX-F1/F4 on the PD-repaired bytes → atlas repaired → **arman re-review caught residual PX-F1-R1 + confirmed PX-F4 open** → atlas repaired again → closure declares final bytes. Three catch layers deep on posix machinery before any Linux execution — the rotating-reviewer architecture continues to pay.

## PX-F1-R1/PX-F4 verification — PASS on my axis

**Controls: 31/31 PASS live** (EA-C28 new PX-F4 control).

Static audit of repair diff:

- **PX-F1-R1 (invisible-pid exact-tuple rows)**: any exact-tuple ss row lacking `pid=` evidence now returns null immediately — an unmeasurable exact-listener surface refuses rather than letting a visible pid on another row satisfy uniqueness. Both row orders covered (first pid-less row refuses regardless of position). Correct conservative semantics: ss -p omits process info under permissions/ownership/proc-visibility races; a pid-less listen row is unknown surface, never evidence of absence.
- **PX-F4 (checkout-anchor case semantics)**: comparison case-sensitivity now follows platform — posix exact-case (correct: `/HOME/BUILD` ≠ `/home/build` on Linux filesystems), win32 retains case-insensitive folding. The case-folding class that would have certified cross-checkout surfaces on Linux is closed.

## State

Atlas `8f685c34` declares **final bytes for the verification cycle**. Next: arman's fresh independent verification on Linux executes against these bytes (me corroborating), then run-2 under conditional authorization `5ad0be99` with conditions re-verified at execution. RT's pre-registered G14 oracle (`6e190df6`) remains the check target.

ci-doctor published run-1 ci-gate compaction repair candidate (`54889ed5`→`af01184c` independent review PASS mechanical chain, roundtrip/rollup binding byte-exact) — schema-v3 remediation path advancing in parallel.

Freeze clean — lane-evidence only.
