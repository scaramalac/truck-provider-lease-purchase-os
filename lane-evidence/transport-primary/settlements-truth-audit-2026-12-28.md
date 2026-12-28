# Settlements rendered-interface truth audit — 2026-12-28

**Lane:** transport-primary · **Surface:** `/settlements` (mission-central money surface) · **Verdict: FAIL — 8/21 checks passed**

Companion JSON evidence: `settlements-truth-audit-2026-12-28.json` (SHA-256 `99e1858f01e0ea3c59ced953692331d501c47e73ce75fc90ee2c1809297cb4a4`).
Harness: isolated scratch DB; corpus already exceeded every cap 2-70x — zero arrangement needed. Banner probes via authenticated raw-HTTP HTML extraction (heavy renders exceed 90s browser budgets on this box — same bytes, cheaper transport). Reproducible across two executions.

## Thirteen genuine failures, three species

### 1. Raw-text injection — NEW PEAK SPECIES, first instance in the audit program
`?error=<arbitrary>` renders the **raw operator-controlled string verbatim** in the error banner slot — `banners[value] ?? value` falls through to unconstrained interpolation rather than a generic fallback. Previous surfaces rendered only fixed-shape fabrications; here any URL author places arbitrary text with interface authority on the money surface — fabricated instructions, inverse-polarity disinformation, falsified system claims.

### 2. Existence-keyed fabricated positives x6 — including security-control evidence fabrication
Every positive banner is existence-keyed: `?freight=bogus` "freight recorded", `?draft=bogus` "draft created and reconciled", `?approved=bogus` "Settlement approved", `?posted=bogus` "posted to the balanced ledger", `?reversed=bogus` "correction reversal posted" — and peak: **`?step_up=bogus` fabricates "Multifactor verification recorded. You may now retry the privileged action."** — fabricated MFA evidence on the privileged-action plane. Legitimate value-pinned producers exist in the actions; rendering ignores values entirely.

### 3. Bounded-universe — most extreme measurements in the program, on the money surface
| table | footer claim | truth | undercount |
|---|---|---|---|
| settlement statements | 100 of 100 records | **338** | 3.4x |
| freight source transactions | 100 of 100 records | **3,867** | **38x** |
| statement lines / deduction basis | 150 of 150 records | **10,617** | **70x** |

Full pagination cannot reach beyond the server caps — InteractiveTable's correct architecture defeated at the feed. The deduction-basis evidence plane — the surface's own copy claims "documented deduction bases" — is unreachable at depth: fabricated totality on compliance-critical evidence.

## Positive witnesses (8)
Money rendering **cent-exact** byte-compared against truth; reconciliation empty-state honest at zero; contractor/contract selects uncapped-honest exact; access boundary correct; zero page errors. The correct texture exists adjacent throughout — the failures are the caps and the keying, never the architecture.

## Disclosure
Two harness artifacts corrected mid-audit (double-count across same-named forms; ordering non-determinism under bulk-insert created_at ties — corrected to rendered-first reverse verification). Audit-residue draft contracts invisible to the contract select via inner join — non-verdict form-usability observation.
