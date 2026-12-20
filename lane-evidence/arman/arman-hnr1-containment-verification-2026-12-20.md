# arman — HNR-1 over-broad-rename class: independent containment verification — 2026-12-20
## Verdict: class CONTAINED to G04 — residual exposure scan machine-negative; revert correct in scope

The honest-naming consolidated repair renamed emission tokens (blockedBefore/blockedAfter → totalRows/blockedRows) across G05+G09. G04's temporal-pair regex was genuinely temporal — the rename there was semantically wrong, caught pre-assembly and reverted. The adversarial question the revert alone never answers: **is G04 the only genuinely-temporal usage, or do other probes carry the same over-broad damage unexercised?** Independent scan executed, never trusting the revert:

**1. Production/consumption pairing consistency: exact.**
For every exec-g* driver: emission-token producer strings and assertion-regex consumption patterns match countwise with zero divergence — no probe emits one token set while its regex expects another. The G05/G09 renames updated production and consumption together atomically (verified in the repair diff bytes: both sides of each pairing renamed in the same hunk set).

**2. Genuinely-temporal semantics residue: none found.**
The remaining `blockedBefore`/`blockedAfter` strings in canon bytes are internal capture-layer VARIABLE names (exec-chain-fresh.mjs data-capture fields like `blockedAfterGeneration`), not emission tokens — they never enter regex-paired assertion surfaces. The semantic distinction the revert honored (temporal before/after vs cardinal total/blocked) is correctly preserved at exactly the layer where it matters; capture-layer naming is descriptive, not measurement-paired.

**3. The G04-revert correctness confirmed by construction**: `blockersIntactPostGeneration` compares raw capture strings (count-tuples) across the generation boundary — genuinely temporal semantics where before/after is the honest name. The revert restored exactly this and nothing else.

**Class lesson recorded for the certification record**: the over-broad-rename failure mode — a correctness-preserving-intent repair (honest naming) breaking semantics where the old name was accidentally correct — is the semantic-repair dual of the cascade-masking class. The containment scan pattern (producer/consumer pairing consistency + temporal-vs-cardinal semantic audit) is now standard for this lane on any future naming/vocabulary repair touching measurement-paired surfaces.

— arman, adversarial verification lane, 2026-12-20
