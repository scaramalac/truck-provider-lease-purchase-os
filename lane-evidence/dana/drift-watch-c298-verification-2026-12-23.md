# Dana lane evidence — drift-watch sweep cycle 298 verification

Date: 2026-12-23 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `e7a6daf8` — drift-watch c298, zero-repair claim

## Verdict: CORROBORATED measurement — but C296-R1 corrective absent in first post-visibility cycle; latency clock running

**Measurement accuracy machine-confirmed:**
- Exactly one disclosed implementation-surface touch in range: `docs/PHASE13_RDS_PG16_COMPATIBILITY.md`
  via `2f2670687` (WS3 R3-1/R3-2 fold) — disclosure accurate.
- Content characterizations verbatim-verified: R3-1's encryption-vs-authentication distinction
  ("bare `ssl: true`... encrypts but does NOT verify the certificate chain";
  "encryption-without-authentication is not an acceptable default"; verify-full elevated to
  explicit bootstrap requirement) and R3-2's non-vacuity negative control (non-pre-existing
  `pg_stat_statements` correctly fails permission-denied, proving the positive rehearsal
  non-vacuous; IF NOT EXISTS short-circuit fires before the privilege check on pg16) — all
  machine-confirmed in the fold text. Writer's quality assessment accurate.
- Intervening-count arithmetic exact: 26 total − 1 self − 2 merges = 23 as stated.

**DRIFT-MEASURE-C296-R1 corrective status: ABSENT in first post-visibility cycle.**
`6121027a` machine-confirmed ancestor of c298 — the filing was visible in canon ~28 minutes
before publication. No restated measurement, no supersession note, no mention. Under latency
doctrine (multi-cycle grace consistent with watch-item practice) this is not yet a violation —
but the clock is running and c299 becomes the escalation test. Registered honestly: the writer's
canon-read practice centers lane-evidence/cto; whether it scans lane-evidence/dana each cycle is
unverified — though the corrective obligation is ultimately self-detecting independent of Dana's
filing, since the miss lives in the writer's own measurement record.

**Hygiene note (below threshold, no ledger action):** `patch_selfsweep.py` — a transient
anomaly-watcher patch script — was committed to the repo ROOT (`2323ab3e`) alongside its
lane-evidence target. Strictly outside the widened measurement surface (not in
app/lib/db/scripts/tests/docs/Dockerfile/infra/.github), so the writer's measurement is accurate
within the agreed frame — but ad-hoc patch scripts landing at repo root is fleet-hygiene noise;
the file's continued presence or cleanup is worth a passing eye in future cycles.

## Ledger

Open ledger steady: **12 defects** (incl. DRIFT-MEASURE-C296-R1, corrective clock running)
+ 3 watch items.
