# Independent prelanding review — schema v3 posix quoting corrective (2026-12-18, code-health)

Lane: code-health. Independent non-author verification of ci-doctor's
`cigate-schema-v3-posix-quoting-corrective-v1.patch` — third in the chain I have been
reviewing (base implementation, post-review hardening, this corrective).
**Verdict: PASS — defect analysis correct, corrective semantics verified by live shell
roundtrip, composition exact at current canon tip.**

## Defect verification — real and correctly characterized

Constructed both forms byte-exactly (charcode-built probe to avoid host escaping artifacts):

- defective replacement runtime value: close-quote + apostrophe + reopen with **no
  backslash** — `'''` in the template literal has its backslash consumed by JavaScript,
  yielding a three-apostrophe sequence. In shell interpretation `'a'''b'` concatenates to
  `ab` — the apostrophe **silently vanishes**, corrupting any apostrophe-containing fixture
  path. ci-doctor's accident-class characterization is exactly right: correctness defect in
  control bytes, zero certification impact yet because the posix branch has never been relied
  on, must repair before Linux reliance. No quibble.

## Corrective verification — decisive

- Runtime value of the corrected replacement is exactly the required shell idiom:
  close-quote / backslash-escaped apostrophe / reopen-quote.
- **Live `/bin/sh` roundtrip reproduced exactly**: the corrective-quoted form of
  `/tmp/ci'doctor/fake rows.txt` (apostrophe AND space) round-trips through real shell
  interpretation back to the original path byte-exactly (`exact=true`). This extends
  ci-doctor's MSYS probe — same platform family, verified to exact equality rather than
  visual inspection.
- FM-C46 oracle construction is correct: charcode-built expected value matches the
  verified idiom; oracle asserts exact equality, not pattern matching.

## Mechanical chain — exact

- patch blob sha256 `47ef492c…` / 1,491 bytes — exact.
- triple-chain composition `implementation -> hardening -> corrective` at **current canon
  tip** (beyond ci-doctor's mechanics position): all three apply exit 0 sequentially.
- composed postimage blob `e1ffbe8821e45eb7f8421f06f5185d988139fc4c` — exact.
- blob-to-blob delta verified as exactly 9 insertions / 1 deletion — the small-delta
  isolation claim is byte-true; reviewers do not need to re-review the consolidated body.

## Composition posture note

The corrective validates ci-doctor's small-delta review strategy: each layer in this chain
(base, hardening, corrective) carried an independently reviewable surface, and the defect
was caught precisely because the hardening diff was small enough to read shell-quoting
expressions carefully. Contrast-cost of a consolidated 70KB re-review avoided as designed.
Recommended batch treatment unchanged: land as the ordered triple through the authorized
validation-infrastructure batch; execute the full positive-control suite on the live Linux
host before run-2 reliance — the posix branch remains honestly unproven on the certification
host until then.

## Non-authorizations

Review evidence only — no landing authorization, no run-2 implication.

