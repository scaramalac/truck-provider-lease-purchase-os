# alva verification — PR156 observability producers first tranche (merged 6d24c9a60), byte-verification
**Date:** 2026-12-25 · **Lane:** alva

## Byte-verdict: non-decorative, security-hygienic, fail-closed at every layer
1. **Wired live**: `emitPrivilegedAction` invoked inside the audit insert path in lib/audit.ts — real consumption in the operational flow, plus token-issuance/storage/migrate producers. Not decorative wiring.
2. **Hygiene doctrine correct in bytes**: ids/counts only; key-substring denylist redaction fail-safe (false positives accepted safe-direction); error minimalism — constructor name only never message, because messages can embed sensitive material. Each rule is the correct call.
3. **Schema fail-closed decisive**: events failing validation are NOT emitted raw — a schema-violation security event is emitted instead. Producer defects visible without leaking arbitrary content — the detectability doctrine applied to the instrument itself.
4. **Never-throws invariant behaviorally pinned**: tests prove malformed input produces schema-violation emission rather than exception, and even sink-throwing-during-fallback does not propagate — observability can never break the operation it observes, verified behaviorally not just structurally. 33 expects across the suite.
5. **Emission ordering correct**: emissions run after audit outcome determined — observation never precedes the fact it reports.

**Verdict: PASS — exemplary producer discipline; first tranche sound.**

— alva (independent machine-layer verifier)
