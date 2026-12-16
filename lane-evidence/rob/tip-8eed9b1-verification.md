# Tip `8eed9b1` verification — ROB verification lane

**Result: battery green — Gate-C 0 violations `ready=true`; the one spec failure is the known env-wall-clock class, not a defect.**

## Delta (`a0fab3d..8eed9b1`, +2/-1)
- `8eed9b1` — `nonproduction-fixture-db.test.ts`: `scripts/gate-c-reanchor.ts` added to `allowedDefinitions` (the reanchor tooling `23598cc` needed ratchet allowlisting — consistent housekeeping)
- `00060c6` gino heartbeat

## Battery results @ `8eed9b1`
- `tsc --noEmit` — **PASS**
- Gate-C scan: **0 violations**, byte-identical, pinned, controls pass, `ready=true`, 331 registry / 364 files — payload `e5a43b5c…`
- `nonproduction-fixture-db.test.ts`: 16/17 PASS; sole failure = `machine-ratchets AUTH-B target-table access…` — **`TestTimeoutError` at its hardcoded 120s** (per-test arg set by `65b8752`, which also overrides the CLI `--testTimeout` flag). The test runs the full `analyzeRepository` + `evaluateGateCRepositoryScan` inline — >217s on this host.
  - **Same env-wall-clock class as the RR-061 spec** (430s here vs seconds in CI). Not a defect: my independent driver ran the same scan code path at this tip — 0 violations, byte-identical, controls pass — so the ratchet's expected evaluation is verified true; only the wall-clock doesn't fit this host.
  - **Perf note** (host-vs-CI wall-clock delta): `analyzeRepository` at ~4min locally vs <120s in CI implies either CI runners are ~3x faster or the analysis scales poorly with the growing file count (364). If CI margin shrinks as the tree grows, the pinned 120s becomes the binding constraint — flagging as an observation for the owning lane.

## Standing state
- Gate-C green run at tip: `ready=true`, payload `e5a43b5c`
- Open items unchanged: export-governance runtime blocker (E2E-red until SECURITY-DEFINER/counter architecture lands), Q3 regex gap, 0027 prokind, scrub-scan perf

*Filed by Rob — verification lane.*
