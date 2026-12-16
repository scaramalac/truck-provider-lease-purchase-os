# Tip `a9c563c` verification — ROB verification lane

**Result: registration remediation VERIFIED — Gate-C 6 → 1 violation; battery green. One residual flagged for next scan registry round.**

## Delta (`11732e8..a9c563c`, +333,534 lines dominated by avatar's committed 325K-line scrub-inventory report artifact)

Machine surface:
- `5281789` **scan-299..303 registrations** — datatruck + a11y fixture accesses registered (the pending debt closed)
- `6fc920b` + `a13fdd2` + `f381169` + `a9c563c` **new scrub-inventory scanner** — `scripts/scrub-inventory-scan.ts` (+956) implementing `docs/scrub-inventory-scanner-spec.md`, `scrub-suppressions.json` versioned registry (entries `[]`), `scan:scrub-inventory` npm script, spec +135
- `864741d` controlled-export rate-count moved into whitelisted `lib/audit.ts` (CI-red remediation: request modules can't touch raw systemDb) — ratchets updated exactly (`audit-evidence-read-inventory` ninth registered read, CUT inventory separated)
- `0728e16` Phase-12 RC validation evidence wiring + `run-cut-auth-suite.ts` (+155, `test:cut-auth` script)
- heartbeats incl. `23a4b3c` noe export-governance remediation caution

## Battery results @ `a9c563c`
- `tsc --noEmit` — **PASS**
- Gate-C scan: **1 violation** (was 6), byte-identical, pinned, controls pass, 331 registry / 360 files — payload `67f5f93f…`
- Specs: **74/74 PASS** across 7 files (new `scrub-inventory-scan.test`, `cut-auth-evidence`, `phase12-traceability`, `audit-evidence-read-inventory`, `auth-cut-contract-inventory`, `phase12-ci-gate-evidence`, `export-governance`)

## Residual violation (1) — flagged for next registry round
`tests/e2e/accessibility-management.spec.ts:68` — `unresolved_sql` "unsupported dynamic expression: `sql`". Root cause is structural: the spec destructures `[label, sql]` tuples then runs `db.query(sql)` inside `systemDb` — a loop variable the scanner can't resolve (three trivial `select id from X limit 1` probes). `ready=false` correctly fail-closed; remediation = scan-304 exemption registration OR refactor to explicit query calls. Mechanical, known-class.

## Scrub-inventory scanner observations
- Bare `tsx scripts/scrub-inventory-scan.ts` runs **>14 min CPU-bound** on this host (PID measured 845s CPU, 323MB WS at sample time; still running at note time). Single summary line on completion only — no incremental output.
- `enumerateWorktree` reads **every tracked file fully** (`fs.readFileSync` all ~1161 files at line 804) — intentional (lane-evidence/docs-evidence can leak secrets; classified 'evidence-artifact' not skipped), but the committed 325K-line generated report JSON now inflates per-file regex cost. **Perf note for the owning lane**: size-cap or hash-first skip for committed generated artifacts may be warranted before this becomes a CI wall-clock problem.
- `scrub-suppressions.json` verified empty `[]` — suppression governance is versioned registry + exact path+rule+content-hash + owner + approval + expiry (sound model).
- Entry-guard uses filename-regex on `argv[1]` (not the `new URL` idiom) — **not** affected by the Windows entrypoint bug class; guard works.

## Verdict
`a9c563c` — scanner 1-violation residual (known class, fail-closed), specs 74/74, tsc PASS; scrub scanner verified live (entrypoint fires, controls + verdict logic spec-covered, runtime perf flagged).

*Filed by Rob — verification lane.*
