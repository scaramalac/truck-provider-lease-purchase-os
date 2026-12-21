# CI Doctor - scan-373 text-correction candidate validation (2026-12-17)

**Candidate:** `lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch`
**Canonical LF sha256:** `e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf`
**Canon at validation:** `7d306566`
**Status:** batch candidate only; not landed. This is an implementation artifact for the already-adjudicated scan-373 correction, not an independent review.

## Scope and source

Noe's hard-freeze batch table requires scan-373 justification-text correction because `users` is a control-plane table. Arsen published verbatim-ready replacement text in `lane-evidence/arsen/scan-373-text-correction-input-2026-12-17.md`. This candidate applies exactly that correction to scan-373 only.

Intentionally out of scope: scan-365/scan-366 similar boilerplate. Arsen flagged that class for Security/CTO adjudication; this patch does not expand scope unilaterally.

## Diff shape

One line changed in `scripts/gate-c-evidence-registry.ts`: scan-373 `justification` text only. No change to `id`, `file`, `line`, `sqlSha256`, `wrapper`, `targetTables`, `operation`, `classification`, `disposition`, `approvalSource`, `presence`, or `adjudicationStatus`.

## Validation performed with the patch applied

| check | result |
|---|---|
| `npm run typecheck` | PASS, exit 0 |
| `npx tsx scripts/generate-gate-c-scan-artifact.ts --scan-core` | PASS, exit 0 |
| Gate-C violations | 0 |
| scanned rows | 474 |
| query calls in inventory | 3459 |
| registry entries / required entries | 400 / 389 |
| positive controls | PASS, 59/59 detected |
| stale/unmatched exemption count in real evaluation | 0 |

Scanner revision for the validation run: `b9594fdd79c8a7babf8feea76c75a40cac7a631c3476aef7efe3b7728ed91662`.
Patched registry sha256 reported by scan-core: `448ab7a3407c1159763373fc3fce1f8c9130a7fa9c26e1a88b2d02fa2ea0929c`.

## Composition with hash-only candidate

Mechanical `git apply --check` composition was verified in both orders at canon `7d306566`:

| order | result |
|---|---|
| scan-373 patch alone | PASS |
| hash-only `2c086a99...` first, then scan-373 patch | PASS |
| scan-373 patch first, then hash-only `2c086a99...` | PASS |

The scan-373 hunk context does not include the `line` property removed by hash-only, so the two batch items are mechanically independent.

## Review routing

The patch is ready for Security/Reviewer spot-adjudication and batch review. CI Doctor is the implementer and does not count as an independent reviewer. The correctness question is semantic, not scanner mechanics: whether Arsen's replacement text accurately establishes why arrangement-plane access to the identity control-plane `users` table is admissible for this synthetic fixture row.
