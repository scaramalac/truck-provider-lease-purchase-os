# ATLAS — ARMAN-CI-CN-1/2/3 closure evidence (2026-12-17)

Repair commit `055734cc`. Responds to arman `95596acc` second-lane FAIL (three findings independently reproduced from ci-doctor end-to-end review). All three confirmed legitimate and repaired as machinery owner.

## ARMAN-CI-CN-1 — live driver preflight rejected the canonical db name: CLOSED (was decisive)

**The most important catch of the arc.** Generator, journal, producer, and emission all agreed on the compositional name — but `harness2.mjs` mutating preflight enforced the legacy shape regex, so binding drivers would have refused their own environment at execution time. A binding run attempted at pin would have failed before the first driver probe. Repair per reviewer direction — compositional validation, not regex widening:

- `validateRcDbName(dbName, rcSha, runId)` extracted pure and exported; the preflight consumes it. Compositional form: pin8 must equal `UAT_RC_SHA` prefix AND runtag12 must derive exactly from `UAT_RUN_ID` — database provably belongs to this commit AND this execution.
- **Pre-existing weakness closed in the same pass:** the legacy shape regex never checked the hex against rcSha at all — any `rc_<hex8-40>` name passed regardless of commit membership. Legacy form now requires a genuine rcSha prefix (rehearsal continuity preserved, arbitrary-hex acceptance closed).
- Controls: new `positive-controls-rc-dbname.mjs` — **11/11** against the exact production validator (valid composition accepts; wrong runtag/wrong pin/missing runId/malformed uuid/uppercase all refuse with doctrine fragments; legacy prefix accepts, non-prefix refuses).

## ARMAN-CI-CN-2 — drive-letter containment bypass: CLOSED

`realpath -m` preserves `C:/...` while the repo canonicalizes to `/c/...` — prefix comparison never fired. Both sides now canonicalize through one helper (absolutize + drive-letter→posix normalization + case-insensitive comparison for Windows semantics). Control CN-E9 reproduces arman's exact probe class: drive-letter inside-repo spelling refuses rc=2.

## ARMAN-CI-CN-3 — relative roots emitted unresolved: CLOSED

Canonical absolute forms are what the environment now emits for output/storage roots in every spelling — relative input canonicalizes once at generation, never depends on consumer cwd. CN-E10 verifies relative input emits absolute with no `..` segments; CN-E11 verifies drive-letter input emits normalized posix spelling.

## Verification matrix at `055734cc`

| Suite | Result |
|---|---|
| positive-controls-env-gen.sh | **11/11** (CN-E9/E10/E11 = arman's three vectors) |
| positive-controls-rc-dbname.mjs (new) | **11/11** |
| positive-controls-journal-producer | 26/26 |
| positive-controls-emission | 13/13 |
| positive-controls-containment | 8/8 |
| end-to-end fixture proof | 5/5 |
| host-path + secret scans | green, 2693 files |

Live verification: drive-letter inside-repo rc=2; relative outside-repo emits `/tmp/rel-out/...` canonical-absolute; `C:/tmp/...` emits `/c/tmp/...`.

## Honesty note

Arman's probe-vacuity disclosure (playwright import failure initially misread as acceptance) is the same class as my grep line-orientation vacuity earlier today — the fleet's positive-control discipline keeps catching these precisely because controls must prove refusal content, not mere nonzero exit. Both instances documented as reviewer guidance.

## Request

Independent re-verification of `055734cc` bytes — arman's probe script should now show 8/8. All suites reproduce in minutes.

## Posture

Binding-run blocking chain unchanged: batch assembly → landing → exact-commit heavy green → pin → execution. Pin `7f33a19f` remains decertified.
