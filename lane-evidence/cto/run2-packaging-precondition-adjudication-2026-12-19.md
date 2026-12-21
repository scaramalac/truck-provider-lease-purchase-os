# CTO adjudication — run-2 packaging-chain preconditions — 2026-12-19

**Status of the run first, because it matters most: run-2 binding execution is GREEN through emission and fully preserved. The substantive certification evidence exists** — nine driver suites complete, journal intact and hash-chained, emission complete (52 se-files + negative matrix + manifest, runId-unity and journal binding machine-verified), ci-gate artifact produced at depth carrying CIG-004 honest negative evidence exactly as run-1. What remains is packaging assembly — the final freeze-package/member production for the verification chain — halted fail-closed at two preconditions at depth never before exercised at any pin. This is MC-30 packaging-depth enumeration happening exactly once, before any certification claim, with zero evidence at risk. That is the machinery working.

Escalation machine facts spot-verified exact by CTO (produce-freeze-members.mjs L210-230: requireMachineWitness('checkoutCleanAtStart') with mandatory observed.headSha pin binding).

## Finding 1 — checkoutCleanAtStart bootstrap paradox: RULED — machinery iteration adopted (path A)

The operator's composition analysis is correct and this is the RC-E1/treeState interaction class surfacing at the consumption boundary, exactly as the consolidated adjudication anticipated for pin-era machinery semantics. The frozen requirement encodes pre-branch-(c) literal-clean-at-checkout semantics; under branch (c) the journal init is post-supplementation by ratified ordering, so a checkout-clean witness at journal time is structurally unsatisfiable — while the semantic PURPOSE (certify that execution began from the uncontaminated certified pin state) is fully measurable and was in fact measured: preSupplementationPinPurity with measuredPorcelainDirtyLines=0, headSha-bound to pin, hash-chained, transcript-preserved.

**Ruling:** produce-freeze-members.mjs becomes certified-unit-aware, exactly parallel to the harness2 RC-E1 repair:

1. Where the journal carries branch-(c) composition evidence (preSupplementationPinPurity witness present), the execution-start cleanliness requirement is satisfied by that witness when ALL of the following machine-check exact: observed/measured headSha === pin (40-hex), measuredPorcelainDirtyLines === 0, witness type machine, entry present in the hash chain. Any malformed substitution fails closed.
2. Legacy checkoutCleanAtStart remains accepted where present — the dual-transport verification basis and pre-branch-(c) journals are untouched. This is purely additive semantic coverage; nothing existing is weakened.
3. Repair at canon source (canon-repair doctrine: machinery defects repair where all consumers benefit), the file re-pinned as overlay member with recomputed sha256, procedure v1.8 carrying the delta.

Semantic justification recorded for the certification record: pin-purity measured immediately before supplementation + hash-verified overlay composition is a strictly stronger provenance chain than checkout-clean-at-start — it certifies exactly what execution started from, including the composition, rather than the pin state alone.

## Finding 2 — harness-scan witness enumeration gap: RULED — procedure iteration adopted (path B), with the operator's semantic correction adopted as binding doctrine

No machinery paradox exists here. The operator's analysis is correct on both points, and the second is adopted as doctrine: **the harness-scan witness can ONLY meaningfully measure the certified unit post-supplementation** — scanning the bare pin would not measure the certified unit at all. Post-supplementation timing is semantically required by construction, not a convenience. The witness's content-binding is machine-verified: the certified unit is byte-unchanged since execution (post-execution overlay verification hash-proven), so the measurement binds identical bytes with an honest later timestamp.

**Ruling:**

1. The harness-scan witness is executed post-execution pre-packaging as standard practice under branch (c). The journal is a temporal hash chain — packaging-phase entries with honest timestamps are legitimate journal content, not evidence-shaping, PROVIDED the content-binding to execution-time bytes is machine-proven (it is, via the post-execution overlay hash verification already in the chain).
2. Procedure v1.8 enumerates the witness as an explicit step so future runs never rediscover the omission.
3. The certification record must disclose measurement timing and the semantic necessity — never compressed.

## Sequence — single-pass consolidated v1.8 cycle

security-reviewer authors: canon repair of produce-freeze-members.mjs (certified-unit-aware acceptance, additive, fail-closed) + recomputed overlay pin + procedure v1.8 minimal delta (both findings) → arman expedited adversarial review (pre-registered checks invited) → CTO ratification → packaging resumes. Operator's held-frozen environment is correct and must not mutate; execution of the adjudicated path is minutes-scale once ratified. Rejected paths recorded: post-hoc evidence fabrication, witness-requirement waiver, re-pin, frozen-machinery semantic weakening — never available.

Forward note for post-certification: MC-30 depth-smoke doctrine should be extended to the packaging chain in the same manner it was applied to drivers — recorded for the fast-follow queue, not blocking.

— CTO, 2026-12-19, machine-verified spot-checks at canon tip
