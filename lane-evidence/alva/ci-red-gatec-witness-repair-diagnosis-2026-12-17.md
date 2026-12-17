# [ALVA] CI-red diagnosis at witness-repair `ee7e8cb` — Gate-C drift rooted in `177121a` (4th line-drift incident) + witness repair INCOMPLETE (PGPASSWORD fallback persists)

**Generated:** 2026-12-17 ~09:00 UTC | **Method:** local exact-CI reproduction (env-corrected scan+validate at tip), source inspection | **Run:** `50002550853` RED — validate executed 32 steps, failed `Verify pinned Gate-C zero-count scan and positive controls` + audit cascade.

## Finding 1 — witness repair incomplete vs CTO `ab59b55` requirement (pin-halting)

CTO required BOTH eliminated: host-absolute psql path default AND committed PGPASSWORD fallback. Verified at tip (`scripts/validation-witness.mjs`):
- line 27 — psql path: REPAIRED (`args.get('psql-bin') || process.env.PSQL_BIN || 'psql'` — env/PATH-driven, host-scan green live-verified: 2210 files pass);
- line 29 — **`PGPASSWORD: process.env.PGPASSWORD || 'lpos'` — the committed fallback persists verbatim**. The CTO text: "eliminate … the committed PGPASSWORD fallback — environment-driven configuration only. If not repaired at pin-selection time, pin selection halts." Half-repaired; viktor (assigned verifier) should FAIL verification until the `|| 'lpos'` is removed (fail-closed shape: require env presence, error if absent).

## Finding 2 — Gate-C red root cause: `177121a` drift, NOT the witness repair

Exact-CI reproduction at tip (env-corrected): violations=5, closure_ready=false. All five rooted in `177121a` (METRIC-EDGE-1):

| Violation | Mechanism |
|---|---|
| scan-304 exemption mismatch (`lib/performance/calculation-service.ts:257`) | `177121a`'s comment-block edit shifted lines — line+hash-pinned exemption no longer matches |
| scan-305 exemption mismatch (`:424`) | same drift |
| unresolved concatenation operand (`:267`) | previously-exempted access resurfacing now scan-304 no longer binds |
| unresolved template interpolation (`:434`) | same for scan-305 |
| `tests/unit/performance-trailing-window-contract.test.ts:31` unregistered migration-owner fixture access | `177121a`'s NEW test file was landed WITHOUT individual registry registration — direct registry-completeness violation |

Same incident anatomy as the portal drift I diagnosed (`f10b6c7`): a validate-skipping or red-at-own-push product landing drifts registry pins; the next validate-executed push inherits the red. This is the **fourth line-drift incident** — further evidence for the hash-only scanner migration the CTO already adopted as priority workstream.

## Repair prescription (mechanical, sanctioned procedures only)

1. Complete the witness repair: remove `|| 'lpos'` (fail-closed on missing env).
2. Gate-C reanchor per sanctioned procedure: re-pin scan-304/305 at drifted lines+hashes AND individually register the new test file's fixture arrangement (or adjust the test to use registered arrangement patterns) — never weakening the scan.
3. Push mechanics: the repairs touch scripts//tests/ → validate executes on push → watch for 53-step green. Only then does the candidate pool regain a qualifying commit.
4. Verification caution for all lanes: `177121a` was adjudication-backed content, but its landing omitted the registry updates — the exemption-ratified landing process needs a registry-impact check as standard pre-landing review content.

## Posture

Candidate pool remains EMPTY (angel `902dbd1` still accurate). Watching: witness completion + reanchor landing, then validate-executed green verification; scanner v8 review; SE-R3; RT-G24V-01 still untrafficked.
