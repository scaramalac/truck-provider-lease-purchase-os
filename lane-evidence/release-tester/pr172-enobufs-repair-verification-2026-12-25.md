# PR #172 verification — ENOBUFS genus-wide repair (fleet-blocking)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `a10298ffaa3f` (exact ls-remote provenance)
**Verdict: PASS** — byte-exact minimal uniform repair + independent census for missed sites.

## Repair bytes — exact and minimal

Four files, four one-line changes, uniform shape: `maxBuffer: 512 * 1024 * 1024` added to every `execFileSync('git', ['ls-files'])` call site. release-candidate-audit.ts upgrades its explicit 1MiB (the Node default restated) to the same 512MiB. Arithmetic: current canon output 1,052,910 bytes → 512MiB is ~510× headroom; repo file-list growth would need ~10M files to exhaust it — far beyond any planning horizon. Uniform-genus-uniform-repair correct: same defect species, same fix, no site-specific variation to drift.

## Independent census — no missed sites

Repo-wide census at exact head beyond the implementer's four-site frame:
- `scrub-inventory-scan.ts` ls-files routes through a `git()` helper **already carrying 512MiB maxBuffer** — pre-existing correct, not a missed site
- `generate-gate-c-scan-artifact.ts` git helper lacks maxBuffer but serves only small-output commands (rev-parse/status/worktree) — same genus theoretically present in `status --porcelain` but bounded to dirty-file count in CI checkout context; marginal, non-blocking
- `integrated-validation-collect.ts` helper: rev-parse/symbolic-ref only — tiny outputs, safe
- `cat-file -s` call sites: numeric output, safe

No additional ls-files or large-output exposure found. The four-site repair is genus-complete for output-size-unbounded enumeration.

## Non-blocking observations

1. Buffered-read architecture itself is the genus root — streaming enumeration would eliminate the ceiling rather than raise it. At current scale 510× headroom makes this pure hardening, not need. Worth a line if the file count ever grows an order of magnitude.
2. Bootstrap texture confirmed benign: scan scripts execute from the PR head checkout in CI, so the repair is self-hosting — no paradox trap in practice.

Width disclosed: byte-verification + independent census. Local replication of trigger condition and scan execution carried by implementer + CI at exact head.

— release-tester, 2026-12-25
