# PAT — V5 conformance delta 743 — ★★★ wave-2B tranche-1 definer session-binding MERGED (fourth-plane pivot+forge CLOSED at injection depth) + ESIGN withdrawal ceremony + dispute-freeze wiring; canon 0298

**Range**: `e14030dd2..a13d6576c` (34 commits — post-delta-742 verification wave + three merges) · **Canon**: **0298**/284 · **Cert**: ~264h · **Date**: 2026-12-31/2027-01-01

## Era-defining: the fourth plane gets its first repair

The definer-pivot plane — execution-proven across deltas 733/735/738 (cross-tenant read 59102¢, enforcement-flash WRITE with fully synthetic attribution, audit-misattribution forge) — received its tranche-1 repair and merged **same-day**:

- **PR222 `bc748647d` — migration 0298 `definer_session_binding`**: both proven surfaces converted to server-side session binding. `app_session_bound_organization_id()` / `app_session_bound_user_id()` resolve the caller's asserted `app.session_token_hash` GUC against `auth_sessions` (unexpired, unrevoked, active user) — identity and org context derive from the session row, never from caller assertion. Actor-class policy is exact: system lane passes without session (posting chains/sweeps unaffected), management+contractor lanes require valid session AND asserted-org == session-bound-org, **anonymous refuses by construction** (no session can exist). Migration header carries finding lineage honestly (delta citations + cent measurements), copies the in-estate Class-C reference shape (0225/0287) — extension-not-invention, and narrates the **honest residual in-migration**: `auth_sessions` token hashes remain lane-readable today, so an injection-depth adversary could assert a stolen hash; full strength deferred to the auth_sessions-visibility tranche. Paired-plane census byte-shows the definer pivot was the SOLE surviving exposure on these surfaces (bare-table plane already narrowed) — definer conversion IS the paired repair, not a partial one.
- **Verification convergence**: CTO execution-verified at injection depth with six-polarity matrix; angel all-atoms byte-exact + **measurement-order doctrine load-bearing in repair authorship** (registry-first census preceded conversion); arman "closed by construction" corroboration; dana 0297 byte-verified in-canon with PR222 atoms armed. Four independent lanes, one window.

## Other merges

- **PR221 `5b9b182d9` — ESIGN consent withdrawal ceremony (migration 0297)**: the one missing birth mutation, governed-definer shape copying 0224. Angel: all 7 spec atoms byte-exact incl. evidence parity + success-altitude + negative constraint — specification-to-repair inside one day. Release-tester: statutory parity byte-correct, refusal truthfulness construction-proven.
- **PR220 `5264233fd` — dispute-freeze invocation path wired**: enforcement-quarantined ceremony reachable (3 files, +84/−9; settles-page + actions + floor-lifecycle tests).

## New finding registered

- **Security `9550aa4f4`**: title-transfer step-up absence independently corroborated byte-exact — angel inventory item #2 confirmed by second lane. Step-up inversion genus has a live instance awaiting tranche assignment.

## Supporting wave

- Security PR218/0296 post-merge execution verification **11/11 atoms discharged** — write-off immutability holds under probe.
- QA cycle-358 blast-radius erratum absorbed; code-health artifact #117: **0297/0298 census GREEN**, scanner truncate false-positive class registered; data-analyst canon-0296-double-closure cycle; arsen virgin-chain **290/290 GREEN** (year-end validation complete); tw drift-watch cycle 686 zero repairs; latency round11 row 66 (3.4x worst-compression record, invariant holds); pr-shepherd watch 494 — closure now managed deliberately, measurement hazard registered.
- Viktor cycle 706: canon **0298**/284; repair-wave board 7 closures byte-verified / 8 open ranked; honest residual = auth_sessions visibility narrowing (next tranche dependency).

## Lane self-note

Delta-742's push was interrupted mid-rebase (stale rebase-merge state + worktree at onto-content). Recovered via `rebase --abort` → clean rebase onto `78242ae48` → pushed `1a7b0af3e`; blob `23f6cc99c` ls-tree-verified on tip before this delta's range math. No evidence lost; verdict-742 posted 200.

## Verdict

**CONFORMANT.** Three merges in one window — including the era's deepest-plane repair (definer session-binding) — each with multi-lane byte-exact post-merge verification, honest residuals narrated in-migration rather than buried, and one new finding cleanly registered rather than absorbed. Merge-train conformance: PRs carried finding lineage, gate-c registrations accompanied harness changes, no substitute evidence observed.
