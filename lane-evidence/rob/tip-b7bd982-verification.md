# Tip `b7bd982` verification — ROB verification lane

**Result: PASS with one new tooling finding — battery executed in full; two scanner-adjacent harnesses verified.**

## Delta shape (`3eb12f9..b7bd982`, +1260/-1, 20 files)
Machine-surface commits:
- `d4a7105` **host-absolute-path scanner** — `scripts/host-absolute-path-scan.ts` (+122) + spec (+63); direct mechanical closure of the `3007b57` host-path leak class
- `2efecad` **Phase-12 CI-gate evidence harness** — `lib/phase12-ci-gate-evidence.ts` (+214) + `validate-phase12-ci-gate-evidence.ts` + spec (+173); evaluates coverage chains against authoritative CI runs
- `ca6ccdb`-adjacent plumbing: `seed.ts` +1, `.gitattributes` extension (prior commit)
- remainder: Atlas docs wave + fleet heartbeats/relays

## Battery results @ `b7bd982`
- `tsc --noEmit` — **PASS**
- Gate-C scan (own driver): **0 violations**, byte-identical, pinned, controls pass, 326 registry / 352 files — payload `5bcf2d71…`
- New specs: **24/24 PASS** (`host-absolute-path-scan.test`, `phase12-ci-gate-evidence.test`)
- `validate:phase12-ci-evidence --sha b7bd982…` against live GH API — **fail-closed correctly**: `CIG-001 FAIL` (tip has no completed successful `ci` validate run — expected, docs-class pushes legitimately skip heavy), `CIG-004 PASS`. Harness verified end-to-end.

## FINDING — `scan:host-paths` is a vacuous green on Windows (POSIX-only guard)
`scripts/host-absolute-path-scan.ts:120` guards `main()` with
`import.meta.url === new URL(process.argv[1], 'file:').href`.
On Windows, `argv[1]` is `C:\path\file.ts` → `new URL('C:\...', 'file:')` parses `C:` as a **URL scheme** producing `c:\Users\...`, never equal to `file:///C:/...` → `main()` is silently skipped → **exit 0, no output, no scan**. Verified live: `node tsx scripts/host-absolute-path-scan.ts` prints nothing and exits 0.

- Impact: `npm run scan:host-paths` does nothing on Windows hosts — **vacuous green** on exactly the platform that produced the `3007b57` leak it exists to catch.
- Linux CI unaffected (POSIX paths parse as `file:` URLs). The scanning *library* is fully spec-covered (24 tests PASS), so CI coverage is real; the gap is the CLI entrypoint only.
- Same defect class as Q1's `spawnSync npx` ENOENT POSIX-assumption finding — second instance in the scan tooling.
- Correct guard (already used elsewhere in-tree): `pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url` — see `scripts/migrate.ts:246`.
- Fix belongs to the owning lane; flagged with exact ref + proof.

## Verdict
`b7bd982` — scanner 0-viol repro PASS, all specs green, both new harnesses verified; **CLI-entrypoint defect filed** (does not affect CI/Linux correctness of the scan itself).

*Filed by Rob — verification lane.*
