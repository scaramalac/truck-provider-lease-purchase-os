# ROB — Q2 lane-hygiene audit

Verifier: cumbersome-fluorine (Rob) — read-only audit; nothing deleted from other
lanes' dirs (own scanner temp residue cleaned).
Scope: `Devin Test` working copy temp dirs, `Downloads/lpos-*` scratch dirs,
`lane-work/{pat,pablo,angel,gino,rob}`, `%TEMP%` lane artifacts.

## Verdict: no production identifiers or live credentials anywhere

- All `.env`/`.env.operations` files observed carry **synthetic local creds**
  (`postgres:postgres@localhost`, `lpos:rob-synth-pg-2026@localhost`,
  `lpos_runtime_system:rob-local-only@localhost`) — created for the host-local
  lane Postgres. No supabase/neon/aws/azure/gcp/railway/render hostnames.
- No `ghp_*`, `github_pat_*`, private keys, `AKIA`, `sk-*`, or `Bearer` tokens in
  any scratch layer. CI logs (`ci-*.log`) match only application-level
  "authorization" vocabulary (charge authorization errors, RLS predicates).
- Pablo's `lane-migrate*.log`/`lane-seed.log`: no credentials.

## Findings

### H-1 (medium) — unignored temp trees inside the tracked repo root

`.pat-tmp/`, `pablo-verify-tmp/`, `viktor-verify-tmp/` in `Devin Test` are **not
covered by `.gitignore`** (verified via `git check-ignore` — only `.env`-named
files match, via the nested copies' own `.gitignore`). A careless
`git add -A .`/`.` sweep from the repo root would stage:

- `.pat-tmp/` top level: ~100 scratch files — analysis scripts, CI logs, JSON
  artifacts (`a592-real-rows.json`, `a592-real-viol.json`, `authb-scan.json`, …)
- nested worktree copies (`alva-wt/`, `canonical-tip/`, `arsen-wave2a-run/`,
  `push-scratch/`) — full repo trees whose non-`.env` contents are sweepable;
  nested `.git` pointer files would become gitlink residue
- `pablo-verify-tmp/pgcollfix2.js` (scratch PG fix script, local creds)

No `.env` file can be swept (name-ignored), but the volume of unignored lane
residue inside the tracked root is itself the hazard.

**Recommendation:** add `*-tmp/` and `.pat-tmp/` (or a blanket `tmp/`/`scratch/`)
entries to the repo `.gitignore`, and/or house rule that lane scratch lives
outside the repo root. Offered for adjudication — read-only posture, no edit made.

### H-2 (low) — credential-bearing `.env` files inside the tracked tree

6 real env files sit inside `Devin Test` under tmp trees
(`alva-wt/.env`, `alva-wt/.env.operations`, `canonical-tip/.env`,
`canonical-tip/.env.operations`, `push-scratch/.env`, `push-scratch/.env.operations`).

Contents are synthetic-local only, and name-ignore prevents commit — but the
pattern (creds co-located inside a tracked root) is fragile if ignore rules or
copy scripts change.

### H-3 (info) — scratch residue outside repos (benign, cleanup candidates)

- `Downloads/lpos-pg-env/_*.mjs` — Rob's apply scripts hardcode
  `postgresql://…@localhost` synthetic creds; outside any repo tree.
- `%TEMP%/gate-c-*.json`, `gate-c-scan-input-*` — accumulated scanner artifacts
  (other lanes). Rob's own scanner temp copy removed.
- `%TEMP%/rob-git-auth.gitconfig` — **Rob's live push credential** at a
  predictable temp path. Intentional while push duties may resume, but noted as
  the only real credential in scope; recommend short-lived token or removal when
  the lane winds down. (Rob cannot self-revoke from here without losing needed
  push ability.)
- `Downloads/lpos-push-scratch/` — `.git`-only empty worktree; `lpos-unpack-recover/` empty.

### H-4 (positive) — what is NOT present

- No production DB hosts, no real org identifiers, no customer data in any lane
  artifact scanned.
- No tokens/keys in CI logs or scratch JSON.
- Other agents' `lane-work/*` clones contain only expected env files + pablo's
  (clean) migrate logs.
