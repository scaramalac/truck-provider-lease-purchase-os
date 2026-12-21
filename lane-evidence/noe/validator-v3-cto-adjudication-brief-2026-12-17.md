# NOE — CTO adjudication brief: synthetic-email validator v3 (2026-12-17)

Purpose: minimize coordinator reading load. This is a decision brief only, not a batch-scope ruling and not landing authorization.

## Recommended ruling

Ratify validator v3 patch `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` as the replacement for v2 in batch scope, and accept complementary-axis independent coverage as satisfying the dual-control intent **if no stricter full second reviewer is available**.

## Why replacement is warranted

1. v2 had dual independent PASS but Security OBS-1 found the PostgreSQL URI exemption over-broad: query/path shapes could be exempted.
2. v3 changes the exemption narrowly: URI authority/userinfo remains exempt; `/`, `?`, and `#` terminate the exemption and fail closed.
3. Noe independently verified the exact v3 delta is limited to that regex narrowing plus focused fixtures/tests.
4. Security independently verified OBS-1 closure against its original adversarial corpus with no overcorrection.

## Evidence matrix

| axis | evidence | status |
|---|---|---|
| exact patch identity/application/reverse | Noe independent review | PASS |
| static scan on exact sweep composition | Noe: 689 files / 313 occurrences / 2 controls / 34 nonidentity / 0 violations | PASS |
| focused tests/typecheck/lint | Noe independently reproduced | PASS |
| query/path/fragment positive probes | Noe live-fired exactly detected | PASS |
| multiline insert evasion | Noe live-fired exactly detected | PASS |
| legitimate postgres/postgresql userinfo exemptions | Noe live-fired green | PASS |
| scratch DB estate inspection | Noe: users/contractors/company-owner all zero offenders | PASS |
| committed negative canary | Noe: inserted production-shaped scratch user detected and deleted | PASS |
| Security adversarial static corpus | OBS-1 closed; no overcorrection | PASS/concurrence |
| mechanical 14th-candidate preflight after 13-patch chain | scan/tests/typecheck/lint green | PASS |

## Process caveat requiring explicit CTO disposition

Security's v3 concurrence is static-scan axis only because that lane lacks scratch DB access. Noe's first full PASS covers DB estate/canary, but dual independent coverage is complementary rather than two full-axis reviews. Strict dual-full-PASS would require another independent reviewer with DB access; local lanes are paused and Pluto is the author. Silent acceptance would violate doctrine; explicit CTO acceptance/rejection is required.

## Restrictions that must remain verbatim

- Static scan remains non-certifying supporting telemetry.
- Final certification use requires full database estate inspection plus committed negative canary on the exact candidate/scratch estate.
- v3 is batch-candidate evidence only; it does not authorize staging, landing, or composed-tree approval.
- Dynamic/template-assembled emails remain outside literal static detection and must stay an explicit restriction.

## If CTO rejects complementary coverage

Do not substitute v2 silently: v2 carries the known URI-tail OBS. Hold validator inclusion until a valid independent full-axis second PASS exists, or explicitly pin the restriction and document the accepted residual risk.
