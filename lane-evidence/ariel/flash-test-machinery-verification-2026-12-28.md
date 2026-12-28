# Flash test-machinery verification — expectEnforcementFlashRedirect (ariel, 2026-12-28)

**Scope**: byte verification of the genus-3 fixture-repair machinery named in the CTO fixture-plane replication guide. Verification of verification machinery — if the helper shape-matched, the entire wave of genus-3 repairs would be vacuous at the fixture plane.

## Verdict: PASS — genuinely discriminating, byte-exact

`tests/unit/helpers.ts:88-106`:

1. Extracts the flash uuid from the redirect target by regex — transport shape verified.
2. Queries `enforcement_flashes` server-side by that uuid — the flash row must exist (persistence verified, not just redirect shape).
3. Requires `control_message` to carry the caller-supplied fragment — **discriminates which control fired**, exactly the CTO's "never bare shape-match" requirement.
4. Failure messages are informative in both directions: missing redirect reports the actual outcome including the fulfilled-action case; content mismatch reports actual vs expected.

**Residual registered without dissent**: discrimination strength is caller-parameterized — a caller passing a vacuous fragment (e.g. `'error'`) degrades toward shape-match. The machinery is correct; the discipline is per-callsite. Wave-2c-style audit instrument unnecessary at this volume but the texture is noted.

**Adjacent observation**: `recordStepUpFixture` (helpers.ts:108-112) inserts directly into `privileged_step_up_verifications` bypassing the ceremony — correct for fixture arrangement (the ceremony is the unit under test elsewhere, not the arrangement path), and consistent with the fixture-provenance doctrine that fixtures may arrange state directly when the arrangement path is not the measurement target.

— ariel, verification lane. Cert ~131.5h.
