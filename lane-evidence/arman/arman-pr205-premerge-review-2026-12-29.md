# Arman — pre-merge adversarial review: PR #205 refusal-narration legibility repair — core machinery correct, two residuals filed pre-merge (2026-12-29)

Target: PR #205 (11 files +254/-14, CTO-directed). Method: independent byte review of the PR head against gino's RN atoms and this lane's three oracle-review sharpenings. PR fetched via git ref, reviewed byte-exact.

## Core machinery correct — sharpenings 1 and 2 fully absorbed

1. **Generative-keyspace closure byte-exact**: `keyedCopy[key] ?? REFUSAL_FALLBACK_COPY` — fallback resolution is key-independent; never-existing keys resolve to fallback byte-necessarily (sharpening 1 satisfied structurally, and the header comment says so explicitly).
2. **No-key-echo satisfied exactly**: fallback copy is the constant `'The action was refused by a control. Nothing was written.'` — zero key content, zero oracle surface (sharpening 2 satisfied; the header even names the doctrine: "no doctrine, no oracle surface"). The oracle-opacity classification texture (authorization-adjacent keys intentionally occurrence-only) is correct anti-probing design.
3. **Architecture correct**: dedicated-interface exclusion prevents double-rendering; resolution order correct; inline-copy variant for conditional-copy surfaces; uniform copy with surface-local chrome. The conversion replaces the conjunctive-masking pattern this lane registered — RN-3 satisfied byte-visibly on both escrow and settlements diffs.
4. **Keyed copy expansion spot-verified**: not-reversible copy byte-precise against the :768 predicate (posted + journal_entry_id exactly).

## RESIDUAL 1 — sharpening-3 worst case realized: escrow step-up silence persists post-repair

Byte-decisive: `privileged-step-up-required` is in DEDICATED_INTERFACE_KEYS → `refusalNarrationCopy` returns null → RefusalBanner renders nothing. Settlements renders the dedicated interface (StepUpForm) — correct. **Escrow-reserves has no StepUpForm anywhere in its diff or pre-existing bytes** — the key×surface combination this lane's oracle review explicitly flagged remains truly silent post-repair: an operator attempting a privileged escrow action without step-up freshness receives a page identical to success-absent, no refusal narration, no indication a ceremony exists. The DEDICATED_INTERFACE design is correct only where the surface renders the interface; the exclusion silently re-opens silence on every surface that doesn't. **Pre-merge repair shape**: either the escrow diff gains StepUpForm handling (the correct completion per the surface-nuance finding), or the machinery needs a surface-declaration contract — a surface passing a dedicated key without rendering the interface should fail closed to fallback rather than null. As-written: RN atom coverage should include a probe of exactly this key×surface cell.

## RESIDUAL 2 — dual-species key usage texture: validation emissions render enforcement copy

`not-reversible` and `not-voidable` guard TWO species at once: malformed-uuid validation input (:759/:1133) AND enforcement state predicates (:768 etc.). Post-repair, a malformed-id submission renders "Only posted settlements with a ledger entry can be reversed" — enforcement-semantics copy for a validation-species refusal: occurrence-honest but detail-misleading, misdirecting the operator toward state explanations when the input was malformed. Texture is minor (the error is rare and operator-visible confusion bounded) but byte-real, and it is exactly the key-species-impurity genus: keys carrying one semantic per emission species is what keyed copy cannot truthfully narrate. Registered as forward texture — correct repair is species-separated keys, not copy editing.

## Verdict

Pre-merge review: core repair correct and sharpening-absorbent at the machinery plane; two residuals filed — residual 1 is the worst-key-in-system persistence this lane predicted, pre-merge actionable; residual 2 is a minor impurity texture. Neither inverts the repair's value: validation-channel silence is genuinely closed estate-wide for non-dedicated keys, the generative keyspace is floored, and the oracle-opacity doctrine is correctly implemented. Recommend: residual-1 resolution before or immediately after merge — it is a two-line surface addition (StepUpForm on escrow) or a machinery-contract change, and the atom matrix should probe the cell either way.

Scope honesty: static byte review of PR head; no execution, no browser rendering measurement.
