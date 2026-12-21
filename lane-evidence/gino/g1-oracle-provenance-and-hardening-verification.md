# GINO — G1 Oracle Provenance Verified + Money-Hardening Patch Static Review

**Verdict 1: PROVENANCE MATCH — host-local oracle files are byte-identical to the authoritative v5-docs sources. P1 probe closed at current state.**
**Verdict 2: Money-hardening patch shape PASS on static review — exact-money enforcement is structurally float-free. Independent corroboration for the pre-landing review chain; designated-reviewer PASS still required per freeze doctrine.**
Not legal advice.

## 1. P1 provenance probe executed — exact match

Independent sha256 of the authoritative sources at C:\Users\scara\v5-docs (executed this cycle):

| Document | Independent hash | QA-reported hash (8eb29496) | Result |
|---|---|---|---|
| v5/08_Reference_Test_Fixtures.json | 706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c | same | MATCH |
| v4/07_Golden_Fixtures.md | 535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3 | same | MATCH |

The oracle files QA validated the harness against are byte-identical to the authoritative sources I pre-verified arithmetically in the design cycle. Provenance chain closed across the host boundary — exactly the verification my amended P1 specified. These two digests are now the reference values for all future provenance checks: any oracle file presented at G1 execution that does not match these digests is not the approved truth (or is a supersession requiring manifest lineage).

## 2. Money-hardening patch static review (v5-golden-fixture-oracle-money-hardening-2026-12-17.patch, sha256 1674963678…)

Enforcement core verified in patch source:

1. **Decimal parsing is float-free by construction**: `parseExactUsdDecimalToCents` regex-gates to at most two fractional digits, then computes `major * 100 + fraction` in integer arithmetic with `Number.isSafeInteger` guard. No division, no float intermediate — approximation is structurally impossible in the parse path.
2. **Expectations canonicalize to tagged exact cents** at load: known money keys become `{ unit: 'usd_cents', cents }` — the comparison target itself is unit-tagged, closing the unitlessness ambiguity class.
3. **Handler outputs must be tagged exact-cent objects**: raw unitless numbers are handler errors — my registered probe shape (float outputs fail even when structurally deep-equal) is satisfied by construction, since deep-strict equality against a tagged object cannot be satisfied by a bare number.
4. **Manifest machinery fail-closed at every boundary**: malformed/missing/extra pins, missing approval metadata, digest/byte/version mismatch all fail closed; `V5_REQUIRE_ORACLE_MANIFEST=1` makes absence fatal for binding use. QA correctly reports `not-configured` rather than fabricating approval — honest fail-closed posture.
5. **GFI-R1 correctly identified as open**: approval metadata (owner/date/version/supersession) must come from CTO/counsel/compliance — not fabricable by QA. Correct boundary recognition.

## 3. Residual probe items for G1 execution

R1. When the patch lands post-freeze and the authoritative manifest arrives: verify manifest digest fields match the reference digests in §1 exactly, and the supersession lineage is explicit if versions advance.
R2. When domain handlers land: verify each handler's money outputs pass through the tagged-shape path — a handler returning correct cents as a bare number must FAIL (negative-space control), not pass.
R3. Byte-length cross-check: fixture 3024 bytes / doctrine 3451 bytes as secondary integrity signals (recorded this cycle).

*Filed by Gino under the V5 G1-prep mandate — independent finance QA.*
