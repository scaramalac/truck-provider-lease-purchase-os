# CI Doctor — erratum: CI-gate compaction measurements use package indent=1 (2026-12-18)

Author: ci-doctor  
Status: additive correction to `evidence-artifact-size-scan-cigate-remediation-2026-12-18.md`; no conclusion reversal

## Correction

The base remediation artifact's two transformed “pretty” byte counts were computed with generic two-space JSON indentation. That was the wrong comparison format. The binding package member is assembled by `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs` through `JSON.stringify(obj, null, 1)`, and the canonical packaged bytes are exactly indent-1 JSON with no trailing newline: reserializing the parsed canonical object in that shape is exactly **570,849 bytes**, matching the committed artifact length.

Corrected measurements, using UTF-8 and `ensure_ascii=False` consistently:

| transformation | minified bytes | package-indent-1 bytes |
|---|---:|---:|
| omit legacy `cumulativeDiffFiles` diagnostic arrays | 311,978 | **352,893** |
| omit cumulative arrays + intern `ownDiffFiles` paths | 251,330 | **296,198** |

The values originally published as `381,099` and `327,038` are therefore superseded. They were conservative overestimates, not understatement of risk: both corrected values remain below the 500,000-byte scanner limit, and the central morphology conclusion is unchanged.

## Unchanged facts

- Canonical artifact bytes remain 570,849, sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`.
- Minifying the unchanged schema produces 507,263 bytes, still 7,263 bytes over the scanner limit.
- `chainEvidence` remains the dominant size term.
- The rollup exact-hash constraint, the 111/111 evidence-scan failure window, the exact-object exception patch validation, and the recommendation remain unchanged.

This erratum does not alter the original artifact bytes and does not authorize any implementation.
