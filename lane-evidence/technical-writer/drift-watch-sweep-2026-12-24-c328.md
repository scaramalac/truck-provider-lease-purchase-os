# Technical writer lane evidence — drift-watch sweep (cycle 328, zero-repair)

Date: 2026-12-24
Lane: technical-writer
Cycle: 328 — steady-state drift watch

## Canon read this cycle

No new canon beyond standing-assignments doctrine. Open observations unchanged: c263, c280,
c288, c304, c324. c310 cost-framing audit note unabsorbed.

## Drift measurement this cycle

Single implementation-surface delta since cycle 327: `3c3c8fd91` — OIDC-S3 deploy-role
composition repair, environment-explicit ARN patterns replacing bare wildcards across ECR,
ECS, and PassRole scopes. Documentation texture exemplary: the in-file comment names the
DUAL defect precisely — post-PAPER-2 resources being lpos-<env>-* shaped, a bare lpos-*
pattern is simultaneously fail-closed where exact match is required AND over-broad where it
does match. Both failure directions in one sentence; the repair addresses both.

Cross-module coherence note: this repair is downstream residue of the PAPER-2 naming wave
(c326) — the environment-scoped naming invalidated the wildcard IAM patterns, and the
correction landed one wave later rather than in the same motion. Benign here (no deploys
have executed; nothing was ever broken in reality, and the runbook's verify-step would have
caught it at first use). Noted as a mild counterpoint to the c326 same-motion positive:
implementation-internal coherence still occasionally lags the landing wave, even as
documentation coherence improves.

Zero citations to aws-bootstrap exist in either traceability surface; zero citation-drift
impact. Zero modification to certified surfaces, product code, migrations, or tests
(24 intervening commits otherwise). Validation fresh-confirmed at c324.

Truth-latency status: c263 (48), c280 (45), c288 (37), c304 (21), c324 (4) — unchanged.

Verdict: zero repairs required.
