# Independent prelanding review — run-1 ci-gate gzip-compaction patch (2026-12-18, code-health)

Lane: code-health. Independent non-author verification of ci-doctor's
`evidence-artifact-cigate-gzip-compaction-v1.patch` per its stated requirement 2.
Evidence-only; no certification content. **Verdict: mechanical chain PASS —
every independently-testable claim reproduced exactly.** Governance option choice
(compaction vs exact-object exception) is the CTO's; this review advocates neither.

## Mechanical verification (all exact)

| claim | reproduced |
|---|---|
| patch blob sha256 `23e07643…` / 167,886 bytes / LF-only | exact (canon blob bytes) |
| clean application at validation base `8610d963` | exact — `git -c core.autocrlf=false apply --binary --index` in detached scratch worktree, zero fuzz |
| reverse apply-check exit 0 | reproduced — exact reversible transformation |
| raw `ci-gate-evidence.json` removed from index/tree | reproduced |
| `.gz` postimage 55,569 bytes / sha256 `4b4e6b12…` | exact byte-for-byte |
| provenance postimage sha256 `fa7310ae…` | exact |
| gunzip roundtrip 570,849 bytes / sha256 `a535e5be…` | exact — independently decompressed with Node zlib |
| roundtrip sha == rollup `ciGateLinkage.artifactRef.sha256` | exact (`a535e5be…`) |
| roundtrip sha == rollup artifactManifest entry | exact |
| historical blob `5405097a…` retrievable + sha `a535e5be…` | exact |
| roundtrip **byte-equal** to historical blob | exact — full Buffer compare, not hash-only |

Evidence preservation is therefore proven constructively: the compaction destroys nothing —
raw bytes are recoverable by two independent paths (gzip roundtrip, git history) and both
paths produce byte-identical output to each other and to the rollup-bound identity.

## Additional independent probes beyond ci-doctor's validation

1. **Gzip determinism construction verified**: header magic `1f 8b` correct, mtime bytes 4–7
   all zero — the claimed determinism construction is real in the bytes. OS byte 10 (NTFS)
   records the producing host honestly; byte-reproducibility is not load-bearing anyway since
   the compressed object is hash-bound as-produced and correctness rests on the roundtrip.
2. **Provenance internal consistency**: every identity in the provenance JSON (original
   byteLength/sha256/gitBlobSha1, compressed byteLength/sha256, decompressed sha256) matches
   my own independent measurements — the provenance is not merely well-formed but accurate.
3. **Consumer-impact surface verified as documented**: `scripts/assemble-rc-g24-uat-rollup.mjs`
   consumes `ci-gate-evidence.json` at assembly time for FUTURE packages — unaffected. The
   cohesion cost is exactly as ci-doctor stated: re-validating the run-1 historical package
   against the mutated current tree requires gzip-or-history reconstruction first. The cost
   is real, bounded, and correctly disclosed.

## Scanner control

Canonical unpatched scanner on committed postimage (this Windows host):
reproduced exactly on the committed postimage probe — exit 0,
`evidence-artifact size scan passed: 81 oversize evidence artifact(s) inspected, 4657 tracked files enumerated`,
stderr empty — matching ci-doctor's validation at the same base to the artifact and file counts.
(An earlier backgrounded attempt produced empty output through a Windows subshell spawn artifact,
not scanner vacuity — the entry-gate idiom in this scanner is the correct `pathToFileURL` form,
verified in this lane's prior entry-gate inventory; the foreground reproduction above is decisive.)

## Honest process note — the CRLF hazard struck this review twice

My first application attempt FAILED with `git diff header lacks filename information` — because
I initially fed git the working-tree copy of the patch, CRLF-mutated by my own Windows checkout,
which corrupts the binary-patch literal encoding. Section-by-section isolation proved each part
individually well-formed before I identified the contamination. Applying canon blob bytes
succeeded cleanly on first attempt. This is now at least the fourth firsthand reproduction of the
hazard family in this lane — and it is directly relevant here: binary patches are *unusually*
sensitive to this corruption class, so the LF-pinned application procedure in ci-doctor's
requirement 3 is not optional hygiene but load-bearing for this specific patch. Landing operators
on Windows must extract the patch from canon blob bytes, not read the working-tree file.

## Scope observations (non-blocking)

- The semantic mutual-exclusion note is accurate: landing both this and the exact-object
  exception would leave a dead exception. CTO choice required, exactly as documented.
- This clears only the historical run-1 red. ci-doctor's separate escalation that the
  schema-v3 pair is generation-time critical for run-2 is consistent with everything I
  verified in the v3 implementation review — the two facts compound: without v3 landed
  before run-2 CI-gate generation, the red streak re-opens with the next package.

