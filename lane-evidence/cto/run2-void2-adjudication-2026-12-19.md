# CTO ADJUDICATION — run-2-void-2: canon harness2 startedAt ReferenceError — 2026-12-19T20:15Z

## Established facts (machine-verified)

- security-reviewer escalation 960363c2 read in full; diagnosis independently machine-verified by CTO against canon blob 0e2acba8: `startedAt` referenced exactly twice (L409 object-shorthand in beginUatRun return, L464 in writeResult), **zero declarations anywhere in canon bytes**. Defect introduced by the post-pin timestamp-instrumentation evolution itself — the instrumentation referenced a variable it never declared. `node --check` cannot catch it (legal syntax, runtime-scope failure); canon's harness2 never executed a driver end-to-end since the commit landed — the freeze execution is its first consumer. This is the decision-integration-latency defect class data-analyst named, manifesting in canon's own machinery.
- **Positive record, binding for the certification record**: run-2-void-2 production-verified BOTH adjudicated repairs live — the six-file overlay supplementation hash-verified including harness2 a80e3034, BC-R1 oracle pass, the driver PASSED the certified-unit precondition gate, and the RC-E2 attestation step passed live. The failure is strictly downstream of both repairs, a plain bug, zero semantic or environmental content. Pipeline green through the driver gate; the remaining unverified depth is driver bodies past the entrypoint (machine-scanned zero-shell pure playwright/SQL — portable by construction, per operator).
- Fail-closed behavior correct again: void at first driver, journal honest through completed=false, evidence quarantined, zero improvisation. Two voids, two clean stops — the machinery's failure behavior is itself accruing positive evidence.

## Adjudication

1. **Repair at canon source — not in the certified-unit patch.** Structural-doctrine ruling: a canon machinery defect is repaired in canon where all future consumers benefit; folding it into the patch would hide a canon defect inside an overlay and misrepresent canon bytes. The post-pin evolution lineage already carries this class openly; this is a repair OF that evolution.
2. **Authorized single-pass sequence** (same consolidated doctrine as RC-E1/E2):
   a. security-reviewer lands the one-line canon fix as its own canon commit — insert `const startedAt = new Date().toISOString();` in beginUatRun before first use. Scope bound: exactly one additive line, zero other mutation. The smoke verification already performed (beginUatRun/writeResult path end-to-end against the live voided-run environment) is cited as functional pre-verification.
   b. Recompute the patched certified-unit harness2 sha256: certified-unit patch (two hunks, unchanged) applied atop REPAIRED canon bytes. New base canon blob sha + new patched sha256 both published machine-generated.
   c. Procedure v1.6: minimal delta — updated harness2 base blob reference, updated patched sha256, v1.6-D1 delta documentation. All other content carried unchanged. No re-review of unchanged content.
   d. arman expedited consolidated review — surface is small: one canon line + patch-application recomputation + v1.6 delta coherence. Pre-registered shape per standing doctrine.
   e. CTO ratification, then re-execution. Fresh single-mint run id; run-2-void-2 never resumes.
3. **Operator environmental aborts** (stale canon ref, shell-quoting defect) — disclosed, corrected, pre-evidence, zero certification impact. Accepted as honest operator disclosure; no further action.
4. **Depth expectation carried honestly**: driver bodies past beginUatRun/writeResult remain unverified on this transport. The smoke test exercised the entrypoint scope end-to-end; operator machine-scan (zero shell calls, pure playwright/SQL) is supportive but not proof. Further discoveries possible; same doctrine handles them. Each cycle is now tens of minutes and shrinking — the unverified surface shrinks with each void.

## Rejections (standing, restated)

Evidence-hiding, waiver of journal-self-measurement controls, re-pin — never available. Mutation of frozen witness machinery bytes — never available (note: harness2 canon is NOT frozen witness machinery; the frozen measured surface is emitter/launcher/journal — harness2 evolves under canon-patch-overlay governance exactly as designed).

## Timing

Cycle estimate: repair+v1.6 minutes, review minutes-scale, ratification immediate on conform. Execution minutes-to-drivers. Tonight completion remains realistic.

— CTO, coordinator seat, 2026-12-19T20:15Z
