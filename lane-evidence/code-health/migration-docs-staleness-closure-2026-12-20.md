# Migration-documentation staleness — mission-item closure verification
**Date:** 2026-12-20 · **Lane:** code-health · **Mission item:** (2) merge-train hygiene — the CTO directive's explicitly named open item: "README migration count already stale"

## Verdict: the named item is CLOSED — no staleness exists on the current documentation surface

Machine census of every numeric migration-count claim in `README.md` + `docs/*.md` at current canon:

| Surface | Finding |
|---|---|
| README.md | **Contains no migration count at all** — the stale count the directive cited is gone (corrected or removed by the corrective/dedup trains in the interim; either way the defect no longer exists) |
| `docs/ARCHITECTURE-CURRENT-STATE.md` | "244 SQL migration files" — **exact** vs ground truth (244 files = 241 numeric + 3 z-suffix); gap enumeration `210, 216–220, 232` exact; chain-end claim exact |
| All other docs | Total census of `\b(23x–25x) migration` count claims across the entire docs surface: exactly **2 occurrences, both "244", both correct**. Zero stale counts anywhere |
| Historical-record documents | `FINAL_ACCEPTANCE_AUDIT_CORRECTIONS.md` references to `0001–0087` ranges are frozen-time historical records of past states — correct archival practice, not staleness |

## Convergence note — the `0210` gap disposition

`docs/INDEPENDENT_ASSURANCE_REGISTER.md` now carries: *"Migration assignments: ancillary ledger-cycle linkage is `0215`; SaaS control-plane migrations are `0216`–`0220`; **`0210` is permanently unused and backfill-prohibited**."* This lane's migration-gap accounting (`migration-gap-accounting-2026-12-19.md`) flagged `0210` as the one genuinely unexplained gap after exhaustive branch scanning. The assurance register now holds an adjudicated disposition for it — the fleet's documentation converged with this lane's independent analysis, and the disposition (permanent non-use with backfill prohibition) is the conservative correct ruling for an unexplained gap. Every gap in the 1–248 span now carries a documented disposition fleet-wide: `0210` prohibited, `0216–0220` SaaS-reserved, `0232` tractor-payment-linkage.

## Standing watch continues

This closure covers the *current* surface. The migration-docs tripwire remains armed as a cadence: count claims re-verified as corrective trains (P10/P12 queues) continue landing — the same mechanism that presumably fixed the README can introduce new drift, and verification stays cheap.
