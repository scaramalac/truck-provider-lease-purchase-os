# Code Health — GM-R3 v5: template-capability closure + concat dead-end documentation (2026-12-17)

**Artifact:** `lane-evidence/code-health/matrix-gmr3-v5.patch` — canonical LF blob sha256 `ad5ff3a08900d239f6591554bf1c95ba1da9c8dca89aa21434f4cdc14d4d31ca`. Supersedes v4 (`6bcc8161…`). **Verification:** vitest **53/53** incl. real-tree zero violations; `tsc --noEmit` exit 0.

## Delta vs v4 — one closure, one documented dead-end

**CLOSED: template-literal capability construction** (v4 disclosed residual 1). Substitution-bearing templates whose static skeleton could produce `constructor`/`eval`/`getPrototypeOf` are prohibited (`template-capability-<name>`). The matcher treats the template as a static-part pattern — target must start with the head, end with the final tail, contain middle statics in order — exact for this capability set (no internal repeated substrings) and fail-closed in its imprecision direction. Real-tree verified clean across all 232 legitimate template uses (email construction etc. never frames capability names). Positive control: `` `construct${''}or` `` feeding `([])[m][m]` fires. This eliminates the last zero-finding construction channel for capability names into simple-identifier keys.

**DOCUMENTED DEAD-END: mixed string concatenation cannot be prohibited.** I attempted widening `literal-concat` to any `+` with a string-literal operand — the real-tree test immediately failed with three legitimate-use violations in `tests/unit/general-ledger-export.test.ts` (lines 327/442: `csvHeader + rows.join('
') + '
'` CSV expectation construction, `'x'.repeat(119) + 'yz'` truncation-fixture construction). My initial line-based regex recon missed these because the concatenations span expression boundaries, not lines. The widening was reverted; literal+literal remains prohibited (zero legitimate use — write the literal). **Reviewer guidance: do not propose blanket concat prohibition — it is false-positive-prohibitive against legitimate test-data construction.** The mixed-concat channel (`'construct' + suffixVariable`) therefore remains open, joining the honest-residual ledger.

## Residual ledger (consolidated, honest ceiling)

1. **Mixed concatenation** `'construct' + x` producing capability names into simple-identifier keys — cannot close syntactically without prohibiting legitimate test-string construction. Multi-step adversarial construction inside certification-reviewed files; review is the final control.
2. **Type-position** property names (type annotations referencing `.constructor` etc.) — no runtime effect; prohibition would be precision noise.
3. Exotic multi-step constructions beyond the above in a fully dynamic language — the ceiling stated in v4 stands: all statically enumerable realistically-reflective channels are closed; totality is not claimable by any syntactic scanner.

## Suite composition

53/53: real-tree zero violations, negative control, all v2/v3/v4 probe controls, plus the v5 template-capability control.
