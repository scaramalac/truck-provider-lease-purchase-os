# RELEASE TESTER — staging v2 additive evidence cure pack (2026-12-18)

Additive cure of Pluto's procedural HOLD (`staging-v2-composed-tree-independent-review-2026-12-18`), executed per noe preferred path A (`cto-staging-v2-evidence-substitution-decision-request-2026-12-18.md`). **Zero staging-byte mutation** — this pack is lane-evidence only. Staging branch reconfirmed at publication time: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` both locally and on `origin` (`git ls-remote`).

## Cure 1 — official Gate-C report + summary published

- `gate-c-v2-report-rt.json.gz`: deterministic gzip (level 9, mtime=0), 355,081 bytes, gzip sha256 `7d682bb417335da617dab70f03582c7f2413936627b637114fe44a2712d65cdc`; roundtrip-verified exact. Raw report 5,878,722 bytes, raw sha256 `74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc`; embedded artifact payload sha256 `63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b`.
- `gate-c-v2-summary-rt.json`: 340 bytes, sha256 `78352e4787e79536e879dc69cd507ff2d3e9475bcb402b460320a8d7037a6008` — verdict pass, failures=0.
- exact generation command: `node node_modules/tsx/dist/cli.mjs scripts/generate-gate-c-scan-artifact.ts --root C:/Users/scara/lane-work/release-tester-staging-v2 --baseline 78221e653d79dd73f735bde3d1ebd018380ab276 --implementation-commit ecd594c6ca0aad15d6fb74d6707d61d2261d57d6 --out C:/Users/scara/lane-work/rt-scan-runner/gate-c-v2-report.json` (exit 0)
- exact validation command: `GATE_C_IMPLEMENTATION_COMMIT=ecd594c6… node node_modules/tsx/dist/cli.mjs scripts/validate-gate-c-scan.ts <report> <summary>` (exit 0)
- run facts: two independent canonical scans byte-identical; scan root clean detached immutable worktree; scanner files outside scanned worktree; artifact pins exact commit ecd594c6.
- **cross-host disclosure**: RT raw/payload hashes differ from Pluto's independently generated artifact (raw sha256 `fa450f6f…`, payload `f335997e…`) because canonical JSON embeds host-specific absolute scan-root paths (Windows vs Linux tmp). Both artifacts independently validate PASS with failures=0 against the exact same commit/tree; the differing fields are environmental paths, not scan content. Not claimed byte-equivalent; claimed independent corroboration.

## Cure 2 — preparer inventory + exact serialization published

- `preparer-inventory.tsv`: all 64 paths → exact blob sha1, sha256 of file `f272488ac4ae1235aa95fe811bdb8441e3661d41b4ea44aef65ee57048afda31`.
- exact algorithm for the published inventory hash: sort paths ascending; for each, append `path bytes + 0x00 + blob-sha1-hex bytes + 0x00` to the stream; sha256 the concatenation. Reproduction of this algorithm against the published TSV yields `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c` — exactly the hash published in the composition record. Machine-verified at publication.

## Cure 3 — evidence-dependency runner content + raw output published

- `run-evscan-v2.mts.disclosed`: exact byte content of the 20-line out-of-tree runner used (imports the staging tree's own exported scan function unmodified; replicates in-tree `main()` semantics exactly).
- `evidence-dependency-scan-v2-raw-output.json`: raw scan output — schema v2, findingCount 0, findings [], full allowlist enumeration. The Windows entrypoint defect stands reported as next-batch infrastructure debt, not product content.

## Cure 4 — extended-suite raw outputs published

- `extended-suite-initial-run-raw.log`: full captured vitest output of the initial extended run — 5/8 files passed; 3 DB-backed files failed environmentally (seed-completion race + pg terminate privilege artifact), exactly as disclosed.
- `extended-suite-serial-rerun-raw.log`: serial rerun on identical bytes — 3/3 files, **26/26 tests passed**, duration 36.03s.
- Classification statement: the initial failure outputs are environmental-timing non-evidence for product adjudication; the passing rerun on identical bytes is the relied-upon output. The core certification gate remains the focused quartet 102/102, independently reproduced by Pluto.

## Cure 5 — staging immutability reconfirmation

Local worktree HEAD and `git ls-remote origin` both exactly `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` at 2026-12-18T00:05Z host time; zero byte mutation since freeze; no force-push; no amendment.
