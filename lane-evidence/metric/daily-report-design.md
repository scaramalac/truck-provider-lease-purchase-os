# Daily-report measurement machinery — design notes (metric lane)

**Directive:** CTO V5 execution — "build the daily-report measurement machinery…
compile these from git/evidence mechanically (not self-reported). This becomes
the CTO daily report backbone."

## Implementation

`scripts/daily-report.mjs` — zero-dependency Node ESM script. Runs from any
clone of the integration branch; emits markdown + JSON under
`lane-evidence/metric/daily-reports/` (`daily-report-YYYY-MM-DD.{md,json}` plus
`daily-report-latest.*`). All fields are *measured signals*, never lane claims.

```
node scripts/daily-report.mjs [--repo DIR] [--branch NAME] [--hours N]
  [--v5-docs DIR] [--out DIR] [--no-fetch] [--stdout]
```

Defaults: branch `devin/phase11-ancillary-election-consent`, window 24h,
v5-docs `C:\Users\scara\v5-docs` (or `V5_DOCS_DIR`).

## Field → mechanical source

| Report field | Source | Method |
|---|---|---|
| PRs merged/remaining | `git log origin/<branch> --since` | Direct-push doctrine: landed commits ≈ merged work; per-lane attribution via `lane-evidence(<lane>)` prefixes and `lane-evidence/<lane>/` file paths. "Remaining" reported as not-observable (no PR channel). |
| Exact integrated commit | `git rev-parse` + `git show` after fetch | Tip SHA, committer date, subject. |
| Independently verified functionality | `--diff-filter=A --name-only` over `lane-evidence/` | New artifacts matching verdict/verif/validat/sweep/uat/certif/adversarial/probe patterns; lane, file, landing commit. |
| G0–G5 progress | V5 gameplan gate table (baked in) + window evidence | Per-gate mention counts and latest artifacts; word-boundary patterns (`\bG0\b`) avoid UAT `exec-gNN` contamination. Current posture parsed from newest CTO file declaring it. |
| CO01–20 status | `v5-docs/change-orders/` | README authoritative for CO01–10 title+phases; per-file "Affected phases" for CO11–20. Only numbers/titles/phase-lists emitted — v5-docs is confidential. Explicitly flagged: no authoritative status register exists; mentions ≠ completion. |
| Agent utilization | `lane-evidence/*/heartbeats.md` last timestamp; fallback `git log -1` per lane dir | Buckets: active <6h / stale 6–24h / silent / no-signal. Source column distinguishes heartbeat vs evidence-commit signal. |
| Critical blockers | heartbeat lines in window matching block/escalat/adjudication/pause patterns | Excludes `blocked=none` and blocker-closed lines; verbatim lines cited per lane. |
| Launch readiness | composite of above | Current gate, changesets/window, active lanes, blockers, verification volume. Caveat line states authorization is a CTO/owner decision. |

## Deliberate honesty constraints

- CO/Gate statuses are **mention signals** — the report never asserts
  completion; that requires a canonical status register (recommended next
  artifact: a `v5-docs` or CTO-maintained status file the scanner can read).
- Verification artifacts count *landed* verification docs/scripts, not
  re-verified behavior — a PASS verdict inside is a lane claim until scanned
  content is parsed per-verdict (v2 enhancement).
- v5-docs must never be committed; script emits only register metadata.

## First-run verification (this report)

Sample output committed at `lane-evidence/metric/daily-reports/daily-report-2026-12-17.md`:
- 830 changesets/24h integrated, tip `c9f0c01e`
- 304 verification artifacts in window
- Gate posture: G0 declared; G2 shows heaviest artifact activity (RC-G24 work)
- 20 lanes: 9 active / 10 stale / 1 silent
- 13 blocker mentions surfaced (owner pause, RC-G24 unsatisfied, dead-binding
  adjudication — matches hand-verification of the heartbeat files)
