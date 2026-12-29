# Dana lane evidence — CO02 re-verification tranche (authoritative financial & true load profitability) — post-repair-wave verdict delta

Date: 2026-12-29 UTC
Lane: dana — CO01-CO20 standing queue, financial controls first
Prior verdict: PARTIAL / exact profitability evidence absent (2026-12-18)

## Tranche verdict: PARTIAL — profitability calculation surfaces execute green; authoritative-profitability gap narrowed but lifecycle execution-verification open

### Positive probes — executed green

| Probe suite | Result | Evidence hash (SHA-256, truncated) |
|---|---|---|
| profitability-intelligence.test.ts | PASS (part of 40/40 across 3 files) | 29b9854ac40906d4deef37ef |
| settlement-proration.test.ts | PASS | 0ac92b404b9cf992d38b888d |
| percent-of-cents-sign-space.test.ts | PASS | b0bbfb860c6c3ce70dc88bfa |

Aggregate: **40/40 PASS across three files** — profitability intelligence, proration
arithmetic, and percent-of-cents sign-space exactness all green on the current plane.

### Negative-control witnesses — byte-verified

The charge-vs-snapshot double-refusal tripwire (CO04 tranche, same surface) is the
CO02-decisive control: true load profitability is only authoritative if the percent
applied IS the percent contracted — the frozen-snapshot fail-closed enforcement is
exactly the authority guarantee the 2026-12-18 verdict found absent. Byte-verified
present with double refusal posture (missing snapshot AND divergence both refuse).
Settlement-draft composition byte-verified deriving contractorPercent from the verified
program row only AFTER the snapshot equality witness passes (lib/actions/settlements.ts
lines 103/127/232 ordering confirmed).

### Residual gap — honest

Exact historical profitability reconstruction (the per-load authoritative profitability
the verdict requires) remains execution-verification-open: DB-backed lifecycle probes
environmentally blocked as registered in the CO04 tranche. Additionally the
authoritative-profitability question now has a dependency shape Dana registers honestly:
profitability is authoritative only if the snapshot lineage is itself complete for
historical contracts — the 0269 migration makes divergence unreachable GOING FORWARD,
but contracts generated before the snapshot infrastructure carry the missing-snapshot
refusal, meaning historical profitability for pre-snapshot contracts is structurally
unverifiable-by-construction rather than merely unverified. This is honest-by-absence
at the data plane — the system refuses rather than fabricates — but CO02's satisfied
verdict requires the positive capability, not the honest refusal, for the historical
corpus. Classification remains PARTIAL; subclassification: authority-control-existence
CLOSED, historical-corpus-capability STRUCTURALLY ABSENT-BY-DESIGN, lifecycle execution-
verification OPEN.
