# QA lane evidence — golden-fixture harness anti-circularity readiness review

**Date:** 2026-12-18T10:45:00Z
**Lane:** qa-engineer
**Scope:** anti-circularity analysis of the landed V5 golden-fixture harness (`6005bce`) against the fixture-hallucination doctrine and gino's armed probe R2, ahead of the first domain-handler landing
**Execution head:** `1b27ec5cbf03c7105819de84ffedc19c47c97bcb`
**Evidence posture:** analysis only. No product mutation; the corrective design is batch/review input composing with the deferred V5 oracle machinery pair.

Machine artifact: `golden-harness-anticircularity-review-2026-12-18.json` (3,874 bytes, SHA-256 `94e590895b6c22d69c77b82ea656e9da3ba4ea43387d2231035d5f6a8e7c3fef`, LF-only).

## 1. Why this review now

Binding run `2b470085` proved the hallucination class in reality. Gino applied the doctrine to G1 verification design and armed probe R2: bare-number-correct-cents handlers must FAIL at first handler landing — if they pass, the harness is circularly self-agreeing in type-space. QA owns the harness machinery, so QA verified whether the harness as-built can actually guarantee that control.

## 2. Comparison-path analysis (exact machinery facts)

| Fact | Evidence |
|---|---|
| Expectations are copied **verbatim** from the doctrine fixture into the expectation object; the loader enforces ids/coverage/shape but **no canonical representation** for monetary values | `tests/helpers/v5-golden-fixtures.ts` lines 109–123 |
| Comparison is `node:util` `isDeepStrictEqual` — type-sensitive: bare number ≠ string ≠ structured object | line 323 |
| `requireIntegerCentAmount`/`assertExactIntegerCents` enforce safe integers but are auxiliary utilities **not wired into the golden comparison path** | lines 293–305 |
| JavaScript cannot distinguish integer arithmetic from float arithmetic landing on integral doubles — value-level equality can never bind arithmetic exactness | language semantics |

## 3. Findings

### AC-1 — loader does not enforce canonical monetary representation (machinery gap, pre-handler)

If doctrine expectations ever encode monetary positions as bare JSON numbers, a float-arithmetic handler producing integral doubles passes deep-strict comparison invisibly — circular agreement in value-space. R2 then cannot fire because representation-level binding was never required. Today the protection depends entirely on unverified doctrine encoding discipline, not on machinery.

### AC-2 — no negative-space self-test (probe design gap)

The harness suite proves `assertExactIntegerCents` rejects fractional values, but no probe demonstrates that a handler returning correct VALUES in non-canonical REPRESENTATION fails the golden comparison. Without that witness the harness cannot detect its own type-space blindness when handlers land. This composes with — does not duplicate — gino's R2, which activates at first handler.

### AC-POSITIVE — the corrective is narrow, not a redesign

Deep-strict equality already distinguishes representations exactly. Once expectations use canonical representation, bare-number correct-value outputs fail structurally with zero additional machinery. The gap is precisely two elements wide.

## 4. Corrective design (batch input, composes with the deferred oracle pair)

1. **Loader enforcement:** monetary expectation positions must use canonical representation (string-encoded integers or structured cent objects per doctrine); bare JSON numbers in monetary positions fail closed at load time.
2. **Permanent negative-space probe:** a synthetic bare-number correct-value handler output must produce status `failed` against canonical-representation expectations — a standing anti-circularity witness in the harness suite.
3. **Doctrine decision boundary:** which positions are monetary and which canonical form is authoritative belongs to doctrine/compliance — QA does not decide doctrine, and this review intentionally does not implement the patch before that decision exists.

## 5. Boundaries

Analysis only. No product/test/script mutation. No confidential fixture contents were inspected for this review — the findings are structural properties of the comparison machinery and hold regardless of what the current doctrine fixture encodes. The corrective is batch/review input composing with the CTO-deferred V5 oracle machinery pair, not a freeze bypass.
