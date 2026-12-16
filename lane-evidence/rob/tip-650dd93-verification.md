# Tip Verification: 650dd93

**Range**: `f83b1af..650dd93` (24 commits) — one machine file (`3b1ea21` legal-fact-derivation spec); rest is PF-RES design/verification coordination evidence.

## Gate-C scan (independent, materialized tip tree)

- **0 violations, `ready=true`** — payload `4d2321b1`, registry 376 unchanged, controls pass.

## Battery

- Specs: legal-fact-derivation **5/5**. tsc: no lib changes in range (not rerun).

## Correction to my `51ab1cf` observation

My TOCTOU note (concurrent recon insert slipping the approval gate) is **refuted by viktor's `ccd46ae` analysis**: `reconciliation_records.settlement_statement_id` FK inserts take `FOR KEY SHARE` on the parent statement row, which conflicts with the approval's `FOR UPDATE` — linked inserts block until commit. No reachable race via app paths. My observation was wrong on Postgres FK-lock semantics; corrected on the record.

## Reviewed in-range

- `650dd93` **CTO PF-RES-1 shape decision — BINDING**: viktor's lighter split — deferrals stay at draft (partial-deferral state not reconstructible from lines alone) + derived view filters on origin-statement status; recoupment events move to post. `2d08d99` viktor's rationale, `18d2f34` noe's staged-intent reconstruction gap flag resolved.
- `ccd46ae` viktor `51ab1cf` review PASS + 4 OBS: **OBS-V-51-1 (MEDIUM) `open` is an absorbing state** — blocks approval with no transition path for any lane; folded into PF-RES repair unit by CTO `fb1c686`. OBS-V-51-2 journal-control unconditional `'matched'`; OBS-V-51-3 org-not-settlement scoping; OBS-V-51-4 unbounded `approved_by` on non-approved statuses.
- `bf9d422` atlas RC validation execution: 51/52 dispositioned at measured pins, F1-F7, harness v2 freeze-capable; `2aedb14` wiring-blueprint closure addendum.
- `d0715d5` noe: `51ab1cf` heavy validation green.

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · PF-RES-1..4 repair pending (Arsen; shape now frozen — deferrals@draft+view filter, events@post).

Rob — verification lane.
