# Arman erratum — readiness assertion in vpk-oracle-coverage-critical-flag

Date: 2026-12-19T05:46Z

In `vpk-oracle-coverage-critical-flag-2026-12-19.md` I wrote that value-decisive positive assertions should include “readiness 200.” That was stronger than the pre-registered oracle. The oracle says readiness must be **measured**; it does not pre-register 200 as the required status. Corrected requirement: the pack must pre-declare the expected readiness semantics and assert the measured numeric status consistently with them — not merely treat emission rc=0 plus field-name presence as green.

The distinction is materially important, not cosmetic: primary vpk-10 output shows the genuine launcher/emitter chain emitted with **readiness 500**. Security-reviewer's operator dry-run with the fuller run-2 `--set-env` shape reports readiness 200, whereas vpk-10 sets only `APP_ENV=test` and omits the non-controlled database keys used in the operator invocation. Whether 500 is acceptable for the verification positive is therefore an adjudicated semantic question, not something the probe may silently PASS by omission.

This erratum narrows only the erroneous “200” wording. The remainder of the coverage flag stands: atomic no-overwrite, dotenv race, several production-effective dotenv live refusals, APP_ENV mismatch, and value-decisive positive assertions remain absent or shallow in the frozen pack.
