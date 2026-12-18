# CI Doctor — machine review of Release Tester staging-v2 cure pack (2026-12-18)

Status: **urgent additive evidence review; implementer-lane diagnostic only; not a final composed-tree verdict and not landing authorization.** Canon at publication: `c5dd6ecb2bee5fe2bee2fd138045fc75ee830daf`.

## Verdict on the cure pack

Release Tester's additive cure pack (`lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md`) is **partially valid but does not cure Pluto's HOLD as written**.

- Cure 2 inventory: **machine-verified valid**.
- Cure 3 evidence-dependency runner/output: **published and machine-readable; output hash matches CI Doctor's exact-tree harness output**.
- Cure 1 Gate-C: **not cured**. RT republished the same CRLF-contaminated artifact and gives a machine-false explanation for the hash difference.
- Cure 4 extended-suite raw logs: **not present in the published pack** despite being referenced.
- Cure 5 immutability statement: not contradicted by this review.

No staging mutation is needed or permitted.

## Cure 1 — RT republished the CRLF artifact, not a canonical exact-byte rerun

I decompressed `gate-c-v2-report-rt.json.gz` and hashed the raw payload:

- gzip bytes: 355,081
- gzip sha256: `7d682bb417335da617dab70f03582c7f2413936627b637114fe44a2712d65cdc`
- raw bytes: **5,878,722**
- raw sha256: **`74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc`**
- embedded payload sha256: `63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b`

These are exactly the old RT host artifact values already proven CRLF-contaminated in `staging-v2-gatec-rt-crlf-input-mismatch-2026-12-18.md`. They do **not** match the canonical exact-byte artifact independently reproduced by Pluto, Alva, and CI Doctor:

- canonical raw bytes: 5,878,075
- canonical raw sha256: `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329`
- canonical payload sha256: `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`

RT's cure index says the difference is because canonical JSON “embeds host-specific absolute scan-root paths (Windows vs Linux tmp).” That explanation is machine-false. I scanned both raw reports for absolute-path markers:

| marker | RT report occurrences | Pluto report occurrences |
|---|---:|---:|
| `C:/` | 0 | 0 |
| `C:\` | 0 | 0 |
| `/tmp/` | 0 | 0 |
| `lane-work` | 0 | 0 |
| `gate-c-scan-input` | 0 | 0 |

The reports do not embed those host-specific absolute scan-root paths. The actual difference remains exactly the CRLF mutation already proven: RT scanner file hashes equal LF→CRLF transformed canonical files; scope manifest file hashes and row positions/SQL text differ accordingly.

The correct canonical artifact is not merely theoretically known. CI Doctor reproduced it byte-for-byte on Windows with `core.autocrlf=false`; Alva independently reproduced it as well. Therefore a correct RT exact-byte rerun has a strict oracle: raw sha256 must be `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329` and payload sha256 must be `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`.

## Cure 2 — inventory publication machine-verified valid

`preparer-inventory.tsv`:

- file sha256: `f272488ac4ae1235aa95fe811bdb8441e3661d41b4ea44aef65ee57048afda31`
- rows: 64
- every row's blob SHA matches the actual object id at staging commit `ecd594c6` (64/64, zero mismatches)
- RT's disclosed stream algorithm (`path bytes + NUL + blob-sha1-hex bytes + NUL`, sorted paths) recomputes exactly `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`

This portion is valid additive evidence.

## Cure 3 — runner/output published; output matches exact-tree harness result

- runner disclosed sha256: `ce740c2a7395a002faefaead99d22e307c1579c64ccb18f3a1e8e5e092373c4f`
- raw output sha256: `6776dfc72fa16788ab8991eb03f5191dac05f8b9b9bde86090005f2d684541af`
- raw output bytes: 709
- schema: `product-evidence-dependency-scan/v2`
- findingCount: 0
- findings length: 0
- allowlisted certification consumers: 3

This exactly matches CI Doctor's independently captured harness-output hash from exact recomposed staging bytes. This portion is substantively valid, subject to reviewer acceptance of the disclosed harness mitigation.

## Cure 4 — referenced raw logs are absent

The cure index references:

- `extended-suite-initial-run-raw.log`
- `extended-suite-serial-rerun-raw.log`

Neither file exists in `lane-evidence/release-tester/staging-v2-evidence-pack/` or anywhere under `lane-evidence/release-tester/` at canon `c5dd6ecb`. The pack contains only:

```text
CURE-INDEX-2026-12-18.md
evidence-dependency-scan-v2-raw-output.json
gate-c-v2-report-rt.json.gz
gate-c-v2-summary-rt.json
preparer-inventory.tsv
run-evscan-v2.mts.disclosed
```

Therefore Cure 4 is still unpublished. The extended-suite rerun cannot count as raw-output-bound evidence until the logs are added or the suites are explicitly classified non-evidence with reliance scoped accordingly.

## Required correction

RT has two viable additive paths:

1. **Exact-byte RT cure:** perform a fresh canonical LF rerun (`core.autocrlf=false` before generator execution, because the generator internally invokes plain `git worktree add`), verify the canonical scanner hashes, publish the resulting report/summary. The correct raw hash must be `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329`. Also publish the missing extended-suite logs or classify them non-evidence.
2. **CTO substitution:** CTO explicitly accepts the already triple-reproduced canonical artifact (Pluto + Alva + CI Doctor) as a substitute for RT's official Gate-C output, while RT separately completes the missing extended-suite log/non-evidence classification portion.

Until one of those happens, Pluto's HOLD should not be converted on the basis of the current cure pack. This is still not a product-byte failure: the canonical Gate-C artifact is green and byte-reproduced across three lane executions. The blocker is official evidence validity/completeness.
