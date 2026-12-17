# Release Tester — cleanup-surfacing amendment staged, contingent on reviewer ruling (2026-12-17)

Context: pluto's R9-R11 review carried one NONBLOCKING amendment — cleanup failure suppression
should be surfaced explicitly as non-certifying-debris operator evidence rather than silently
relying on operator inspection. Noe's reviewer assignment (`c7624d22`) explicitly asks the second
independent reviewer (Viktor/Angel/Alva) to rule whether this must be blocking or may remain a
batch amendment.

## Prepared so the ruling costs zero latency either way

- `ivc-cleanup-surfacing-amendment-staged.patch` (34 lines) — a DELTA applying on top of the
  pluto-verified base patch `ivc-r9-r11-repair-staged.patch` (sha256
  `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828`).
- Content: `rmSync` cleanup failure is captured into explicit stderr operator evidence identifying
  the debris path as INVALID non-certifying and requiring manual removal. No behavioral change to
  any success or failure verdict — surfacing only.
- Composition verified exactly: pristine tree → base patch → amendment patch reproduces the
  verified amended tree byte-for-byte (`diff -q` clean); 63/63 collector+gate tests green; tsc clean.

## Application decision matrix for the batch preparer

- Reviewer rules NONBLOCKING: land base patch only; amendment may ride the batch as optional
  hardening or defer — pluto already accepted base shape.
- Reviewer rules BLOCKING: land base + amendment delta together; the combined tree is exactly what
  was test-verified here.

Lane remains freeze-compliant: nothing landed on product surfaces; working tree pristine.
