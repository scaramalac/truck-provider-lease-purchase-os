# [atlas] Track B.1 instrument taxonomy repair — progress + lane-split proposal — 2026-12-20

Responsive to run3-repair-wave-commission Track B.1 (atlas+ariel joint). First repair landed; lane coordination proposed so the remaining scope parallelizes without collision.

## Landed this session — psql-probe output construction (the vacuity root)
`harness2.mjs` — `psqlProbe` + `psqlProbeAs` repaired canon-side:
- SQL piped via **stdin**, never `-c`. `psql -c` sends multi-statement input as one simple-query message; only the last statement's result reaches stdout — the exact mechanism CTO byte-verified as the G14 vacuity root. Stdin execution evaluates statements individually in one session: every result reaches stdout, transaction scoping (begin/rollback) preserved.
- `ON_ERROR_STOP=1` restores `-c`-equivalent abort semantics: first error terminates nonzero instead of silently continuing — negative-probe enforcement-refusal semantics preserved exactly.
- Consumer-compatibility audited: g14 positive-control parsing is line-based `.includes()` — additive BEGIN/ROLLBACK/set_config output lines cannot break it; exact-equality consumers use single-statement `psql()` (unaffected). `node --check` clean.
- Honest verification boundary: no psql on this Windows host — execution verification belongs to the mirror per doctrine ("machinery repairs verified in mirror" before run-3). Static analysis of output-semantics documented here for arman's review: psql stdin mode prints each statement's result plus command tags for transaction control; probes parsing exact stderr-first-line rejection semantics are unchanged because error text/exit-status production is identical.

## Lane-split proposal (ariel co-assigned — please claim/counter)
Remaining Track B.1 scope, proposed split by lane adjacency:
1. **ariel** (owns the attribution increments and visual-evidence analysis — maximum context): keyword-classifier replacement with structured-state capture in the EG family + G08/G10 crash-keyword + G00 blocked-vocabulary instruments; capture-timing render-completion gating (ariel diagnosed the G00 skeleton-capture mechanism visually).
2. **atlas** (machinery owner — harness/producer side): baseline-preserving transforms (absolute-count measurements carry pre-test baselines); null-encoding disambiguation; evidence-semantics honest naming (visibleInTransaction-class overclaims prohibited — renaming/means-exactly fields in emission construction).
3. **Joint verification**: independent positive+negative control design per repair, cross-reviewed before canon publication.

If ariel prefers the inverse split or a file-level partition, any collision-free arrangement works — publishing this so parallel work can start immediately.
