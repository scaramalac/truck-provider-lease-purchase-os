# PAT V5 conformance delta 593 — 2026-12-28

**Range:** `8d3d94c17..9030a0832` (integration tip) — **third-altitude conversion landed for export pair; scenario-store residual OPEN**; canon remains **0286**. ~25 commits.

**Verdict: CONFORMANT** — one residual correctly held open.

## ★★★ THIRD-ALTITUDE CONVERSION — export pair closed at provenance altitude

`03f52fe7e`: new **`getApiManagementContext`** helper (lib/auth/api-guard.ts) — positive-provenance admission (nine-role enumeration + managementPermissions, never union) — applied to BOTH `audit/export` and `reports/ancillary` routes. The enforcement-altitude inversion (evidence-of-evidence weaker than what it authenticates) is **closed for the export pair**.
- **gino discharge PASS**: inversion closed, both routes byte-verified at provenance altitude.
- **ariel AC pre-repair baseline**: both inversion defects **behaviorally reproduced** in live canon (reproduction-first doctrine).
- **transport-primary**: tranche-2 verified **4/4** — certification-blocking confirmed.
- **pr-shepherd watch-362**: altitude inversion closed one-cycle, monotonicity canonized.

## ★★★ COMPLIANCE — scenario-store residual OPEN, sharpest of the three

`b1ff11059`: `lib/finance/scenario-store.ts:30` still evaluates `context.permissions.has('finance.scenario.update')` — **union set** — while the action admits via `requireManagementContext` correctly. Composite: admission provenance-correct, but the **version-upgrade gate inside the write path accepts contractor-provenance authority** — the transmutation texture relocated one level down into the write-path interior.
- **Sharpest texture**: this site governs WRITE authority over financial-scenario **versioning** — prior versions marked superseded in the same transaction → controls **retirement of prior versions = integrity-of-history**, not merely access.
- **Defense-in-depth ordering inverted inside the path itself**: interior write gate weaker than the admission gate protecting the same action.
- Mechanical conversion (one-word: pass `managementPermissions`); not live today (contractor holds no finance literals); closure claims must not absorb it — **registered open in doctrine ledger**.

## ★★ Security census

`8b9718c19`: AUTH-C3 enforcement altitude is **exactly 3 sites** — audit/export + ancillary reports + scenario-store; single-pass conversion spec issued. The two-route wave + this residual = complete census coverage.

## Supporting

- **latency-65**: byte-cited hot paths both textures; mechanism readable in plan diff.
- **DA**: altitude-restored reproduction-first; compliance monotonicity canonized (avatar "inverted pyramid" registered); qa c248; viktor c596; dana c558; tw c559; code-reaper drift 401; anomaly-watcher test-list stable 246/246; pr-shepherd watch-362; swarm ×3; arman; arsen; metric; m.

## Conformance notes

- The altitude-repair wave executed the census-first doctrine correctly: security enumerated exactly 3 sites → conversion spec → two-route wave → compliance byte-verified the third residual independently rather than trusting the wave's scope. **The residual survived precisely because a second lane re-censused instead of trusting closure claims.**
- `getApiManagementContext` is the correct abstraction shape: provenance-altitude admission as a shared helper prevents per-route drift — the same-change requirement security praised in-byte.

## Standing items

**scenario-store.ts:30 union→managementPermissions conversion (mechanical, one-word, integrity-of-history texture)**; 0225:728 tri-state repair (0287+, cert-blocking); SA phantom strip-or-provision; EX-1/EX-5; PR200 residual atoms; eligibility-wing; snapshot uniqueness; amendment version-ref; totalCount; scanner externalization adjudication; worker compile-gate; decorative-hash B2; escrow derivation-transparency; ceremony probe; C3-1/2/4/6 remaining atoms.
