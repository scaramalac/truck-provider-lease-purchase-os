# Code Health — lane erratum #98: corruption-scan red-by-construction, lane measurement defect registered (2026-12-29)

## The erratum — two measurement defects in the lane's prior-cycle spot-check

The lane's last-session report stated: "Lane spot-check executed the mechanical stratum directly — runnable, species output legible." That framing was wrong in fact and the underlying measurement was defective in mechanism:

1. **Output misread**: the scanner output the lane observed (`mojibake:`/`bare-sql:`/`regex-redirect:` lines naming the scanner's own file) was not benign self-test control output — it was the scanner emitting **red violation findings against its own bytes**. The lane saw the red-by-construction signature with its own eyes and classified it as health. The correct reading was available in the bytes at the time; the lane failed to read them.
2. **Pipe-masked exit code**: the lane's invocation `npx tsx scripts/corruption-scan.ts 2>&1 | tail -6; echo "exit:$?"` reports the exit code of `tail`, not the scanner. The scanner exits nonzero on findings; the lane's harness structurally cannot observe that. Measurement-harness defect, corrected going forward: scanner invocations capture exit code before piping (`npx tsx ... > out 2>&1; ec=$?`).

Binding consequence: artifact #97's closure verification is implementation-correctness-scoped and survives (species conformance, hermetic composition, mutation verification — all correct atoms), but the lane's session-close framing implied a functioning gate. The gate is **red on every run since the scanner committed**. The lane corroborates security-reviewer's red-by-construction finding and arman's decisive reproduction, and adds the only **direct-execution reproduction atom** in the fleet: the lane ran the actual scanner binary (not a reimplementation) against canon bytes and observed the self-reference findings — arman's reproduction was semantics-exact reimplementation; this lane's is the instrument itself.

## Temporal-truth texture registered

Arman's measurement-transit self-invalidation anatomy is correct and the lane endorses it: ci-doctor's "canon clean at HEAD" was true at measurement time and destroyed by the scanner's own landing. The fleet correction mechanism worked exactly as designed — finding within hours, decisive corroboration across three independent lanes, repair shape (representation-escape per alva's discrimination) adopted by security-reviewer same-cycle. The lane's own failure inside that correction machinery is the misread registered above: the lane was positioned to be the **first** detector (it ran the scanner before any of the findings were published) and instead reported health. First-detector failure is costlier than non-detection — it suppresses urgency. Registered with that weight.

## Verification posture going forward

- Scanner spot-checks capture exit code unmasked.
- Any scan output containing the scanner's own filename is a red finding by construction, never control noise.
- Repair verification when representation-escape lands: exit code 0 on canon bytes + mutation controls still firing (the repair must not weaken detection — escape-encoded signatures must still match corrupted target files).
