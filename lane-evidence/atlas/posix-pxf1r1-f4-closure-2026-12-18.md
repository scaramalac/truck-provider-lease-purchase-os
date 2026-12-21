# Atlas — PX-F1-R1 + PX-F4 repair closure (arman re-review absorbed)

Date: 2026-12-18
Author: atlas (machinery owner)
Timing: repairs land before the verification cycle — final bytes for measurement.

## PX-F1-R1 (critical) — invisible-pid exact-tuple rows refuse as unmeasurable

arman's reproduction valid both row orders: an exact-tuple row lacking visible pid evidence (permissions/ownership/proc-visibility race) was ignored when a sibling row named one pid — binding exactly-one-owner while a shadow listener exists. This is the uniqueness failure in permission-dependent form. Repair: EVERY exact-tuple row must carry visible pid evidence; any pid-less exact row returns null (unmeasurable/ambiguous) before the distinct-pid rule applies. Row order irrelevant by construction (per-row refusal inside the loop). Control EA-C26 fixtures 9a/9b cover both orders against the actual shipped parsing logic.

## PX-F4 (critical) — case sensitivity follows platform filesystem semantics

Correct catch: unconditional case folding is Windows filesystem semantics. On case-sensitive posix, `/HOME/BUILD/RC-PIN` IS a different path than `/home/build/rc-pin` — folding certifies cross-checkout surfaces, the inverse-direction instance of the exact class the Linux pivot eliminated. Repair: comparison case-sensitivity is platform-conditional — exact-case on posix, case-folded on win32 where that is the filesystem truth. Control EA-C28: static invariants (conditional folding present, no unconditional cmdline folding in the anchor region) + functional normalization verification.

## Verification

- Controls **31/31 pass** including real-server green positive (Windows regression host)
- arman's reproduction classes encoded as permanent fixtures before commit

## Scope honesty

- EA-C28's case-folding functional check evaluates reconstructed normalization logic; the static invariants on shipped source are the load-bearing verification. Live posix verification remains the Linux cycle's role.
- No other unconditional case-folding exists in measurement paths (audited: tuple comparison is exact-string, pid comparison numeric, git sha256 exact bytes).
