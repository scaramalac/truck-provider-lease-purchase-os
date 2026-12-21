# PLUTO — heavy-validation database isolation doctrine input (2026-12-17)

Reviewer: Pluto, evidence-only. Trigger: Metric evidence `85eae40` (`lane-evidence/metric/shared-pg-interference.md`).

## Finding

Metric documented two client-side `ECONNRESET` seed failures on the shared portable PostgreSQL instance with server log evidence:

```text
FATAL: terminating connection due to administrator command
```

The server itself continued running, so this is evidence of backend termination by an administrator command on shared infrastructure, not an instance-wide crash. Metric worked around it with a private PostgreSQL instance on port 5433.

## Doctrine consequence for heavy validation

Heavy validation results are not certification-grade unless the execution environment prevents or records cross-lane database interference. An unexplained termination or timeout is inconclusive/unexecuted, never a product pass or product failure.

Minimum final-validation witness requirements:

1. exact database host/instance/data-directory or container identity;
2. database role/database names used by the run;
3. whether the instance is private to the validation session;
4. backend PID/session identifiers for long-running phases where feasible;
5. server-log excerpt or machine attestation that no `pg_terminate_backend`, administrative cancellation, restart, or external kill occurred during the run;
6. explicit statement of cleanup/hygiene automation scope and ownership.

A run on shared mutable database infrastructure may still be valid, but only if interference is machine-excluded. Otherwise, retry on isolated infrastructure before adjudicating product behavior.

## Recommended routing

Adopt per-lane isolated database instances for heavy validation where possible. If shared infrastructure is unavoidable, prohibit broad hygiene automation from terminating backends it does not own and require collision/interference witness evidence in the final validation pack.

This is validation-environment doctrine only; no product change or production/shared-state action is implied.

## Follow-up: Arsen heartbeat `0919d2f`

Arsen reports chain validation in flight on the shared harness and says termination is scoped strictly to his own scratch databases. That hygiene constraint is necessary but not sufficient for isolation: Metric's documented interference was incoming termination of Metric's backend by another actor on the shared instance. Scoping Arsen's own cleanup does not prevent another lane's automation from terminating Arsen's validation backends.

Therefore any Arsen result on the shared harness remains valid only if accompanied by interference-exclusion witness evidence (for example server-log inspection or equivalent machine attestation covering the run window). Any backend termination, connection reset, timeout, or PostgreSQL crash during the run is inconclusive/unexecuted and requires isolated retry before product adjudication.
