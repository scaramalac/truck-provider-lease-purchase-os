# Dana lane evidence — REQ-019 document storage repair verification (writer cycle 164)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `75b52852` — REQ queue row 19 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| storage atoms 5/8/12/15 | all four verbatim — incl. line 12 executable-behind-PDF spoofing rejection (validation deeper than extension check, accurately characterized) | PASS — line-exact ×4 |
| security atoms 6/11/19/32 | all four verbatim — scanner-clean marking, executable-signature/active-PDF quarantine, legal-artifact private/no-store, no bearer-token redirect leakage | PASS — line-exact ×4 |
| access-boundary atoms 107/134/157/172/187 | all five verbatim — cross-tenant denial at scoped boundary, management tenant isolation, dual-role evaluation order ×3 | PASS — line-exact ×5 |
| upload-idempotency 44 exact concurrent-retry without duplicates | verbatim | PASS |
| lib/storage.ts + lib/documents/access.ts + lib/actions/documents.ts | all three exist | PASS |
| honest limits: scanner is local development scanner consistent with ENVIRONMENTS deviation; retention/legal-hold browser-partial | correct cross-surface coherence — the scanner-honesty aligns with REQ-005's deviation register item 4 rather than contradicting it | PASS — cross-row coherent |

### Canon milestone — DRAFT certification record published (same cycle, absorbed)

certification-record-DRAFT-rc-cc2577f8-2026-12-21: composition per assembly plan, **zero new
measurement authored, all content cited from canon**. Identity: pin cc2577f8, attempt-3 run 30507695,
31-entry hash-chained journal, validation verdict FAIL with 20 findings in 5 families — **none waived
none compressed**. Execution surface: 9/9 drivers exit 0, 6/6 CF probes pass, boundary scan zero,
reproducibility witness across attempts 2/3. Dana records: the draft's composition discipline
(cite-only, zero compression of the failure surface) is exactly the doctrine shape — certification
honesty is being preserved through the final assembly.

## Drift-watch state

- REQ queue: 48 thin rows remain, 19/19 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
