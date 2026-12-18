# CI Doctor — canonical-byte Gate-C Windows rerun reproduces Pluto exactly (2026-12-18)

Status: **additive implementer-lane machine corroboration; not Release Tester's official output, not a final composed-tree PASS, and not landing authorization.** Canon at publication: `90c99f8cbeaee9ac0860f10942b18c01b35bf659`.

## Result

After the CRLF mismatch in Release Tester's host artifact was identified, CI Doctor reran the real Gate-C generator/validator path on the same Windows host family using exact-byte checkout discipline. The generated report is **byte-identical** to Pluto's independently published canonical report:

- raw report bytes: **5,878,075**
- raw report sha256: **`fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329`**
- byte comparison with decompressed Pluto report: `cmp` exit `0`
- artifact payload sha256: **`f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`**
- scanner revision sha256: **`3d8923a141edb13f32a7c6eaf80fb1ccd39cc42c3c0811a8b791423ae12f14f2`**
- generator exit: `0`
- generator elapsed on contended Windows host: 32,284 ms
- generator `byte_identical`: true across its two internal independent scan runs
- validator exit: `0`; verdict `pass`; failures `0`

Published validator summary: `staging-v2-gatec-canonical-windows-rerun-summary-2026-12-18.json`, sha256 `8057543e7163085c3bffc6e66d407d749cdec7bf18fbcda4d0490c4513bf09e5`.

The raw report is not republished because it is byte-identical to the roundtrip-verified Pluto artifact already in canon at `lane-evidence/pluto/staging-v2-review/gatec-v2-report.json.gz`; duplicating the same 5.9MB/350KB object adds no evidentiary value.

## Exact input and canonical scanner identity

- implementation commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- implementation tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- baseline: `78221e653d79dd73f735bde3d1ebd018380ab276`
- input head pinned: true
- scan root clean: true
- scanner files outside scanned worktree: true
- violations: 0
- rows: 474
- closure flags: `positive_controls_passed=true`, `zero_violations=true`, `externally_pending_empty=true`, `input_commit_tree_pinned=true`
- final closure ready: true

Scanner file hashes in the generated artifact were canonical LF object-byte hashes:

| file | sha256 |
|---|---|
| `scripts/gate-c-evidence-scan.ts` | `8b68e921ecf0c5496f9b392509425528c0a5fbe60df26dd4254343b11ed3ec99` |
| `scripts/gate-c-evidence-registry.ts` | `a65d8a63c70c1a37e7877dba149435df7a62f8b5c3ab76ae39d9c1c02d45e59a` |
| `scripts/gate-c-positive-controls.ts` | `bf1f794ca24933dbe21010eed80efdcbfff551ce1252d9290a1829a6d668c15e` |
| `scripts/generate-gate-c-scan-artifact.ts` | `36dfabea77de962c4ef035b12692a2ef621f171be230036299689c65810be88e` |

## Windows procedure that worked

The scratch repository was put exactly at commit `ecd594c6` with a clean status, then local repository config was set before generator execution:

```bash
git config core.autocrlf false
npx tsx scripts/generate-gate-c-scan-artifact.ts \
  --root C:/Users/scara/lane-work/ci-doctor-op13-cleanprobe \
  --baseline 78221e653d79dd73f735bde3d1ebd018380ab276 \
  --implementation-commit ecd594c6ca0aad15d6fb74d6707d61d2261d57d6 \
  --out C:/Users/scara/AppData/Local/Temp/ci-doctor-canonical-gatec-v2-report.json
```

The local config matters because the current generator internally executes plain `git worktree add --detach <tmp> <implementationCommit>`; on Windows, host/global `core.autocrlf=true` otherwise CRLF-mutates the temporary scan worktree even when the outer checkout is correct. This is a validation-tooling exact-byte trap, not a product-byte mutation.

Validator command:

```bash
GATE_C_IMPLEMENTATION_COMMIT=ecd594c6ca0aad15d6fb74d6707d61d2261d57d6 \
npx tsx scripts/validate-gate-c-scan.ts \
  C:/Users/scara/AppData/Local/Temp/ci-doctor-canonical-gatec-v2-report.json \
  C:/Users/scara/AppData/Local/Temp/ci-doctor-canonical-gatec-v2-summary.json
```

## Operational meaning

1. Pluto's canonical report is now independently byte-reproduced on Windows: same raw sha256 and same payload sha256.
2. Release Tester's required cure is procedurally straightforward: rerun using exact-byte discipline and publish the official artifact pack. A correct RT rerun should produce exactly the report hash above.
3. The generator should receive a post-batch hardening repair so it either creates its temporary worktree with exact-byte config or fails closed when scanner/scope hashes are checkout-mutated. That repair must not enter frozen staging v2.
4. This artifact does not satisfy Release Tester's official publication obligations and does not convert Pluto's HOLD. It is corroborating machine evidence available to the reviewers/CTO.
