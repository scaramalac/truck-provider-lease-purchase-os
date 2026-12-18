# CI Doctor — Gate-C exact-object-byte hardening proposal (2026-12-18)

**Status: candidate patch proposed, not landed.** Independent prelanding review requested; do not land outside the authorized scanner/certification-machinery batch channel.

## Defect closed

The staging-v2 CRLF evidence fiasco was caused by two coupled gaps in `scripts/generate-gate-c-scan-artifact.ts`:

1. implementation scan-input worktrees were created with plain `git worktree add`, inheriting host `core.autocrlf` and materializing CRLF-mutated scan input on Windows;
2. the generator pinned commit/tree/status but never verified that scanned file bytes were exactly the HEAD git objects.

Observed consequence: RT raw artifact sha256 `74b1b382…` / 5,878,722 bytes versus canonical-LF artifact sha256 `fa450f6f…` / 5,878,075 bytes. CTO ruling `c454b0b1` classified CRLF artifacts non-evidence and recorded the LF/pin-mandatory restriction.

## Candidate patch

Patch: `lane-evidence/ci-doctor/gate-c-exact-byte-hardening-v1.patch`

- patch sha256 `fafda4671e214115861e58b77a1ae0cb784633d687f3fe2286633a979cbbd7df`, 3,978 bytes, LF-only, NUL-free
- base: staging v2 `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`, tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- base file blob `255a152ee66e9dfdcfcf649aa0e492b95897ef4b`, sha256 `36dfabea77de962c4ef035b12692a2ef621f171be230036299689c65810be88e`, 13,357 bytes
- patched exact file blob `842f8190dfc740edc49cc7552ff68c0c639195cc`, sha256 `a0ee2f27f8ee4fac93c8a2694847f686641a4f4ff58ba8f5f9482e943ed751de`, 15,335 bytes, LF-only
- diffstat: 47 insertions, 2 deletions in `scripts/generate-gate-c-scan-artifact.ts`

## What changes

- scan-input worktree creation becomes `git -c core.autocrlf=false worktree add --detach ...`;
- HEAD blob identities are enumerated with `git ls-tree -r -z HEAD -- app lib scripts tests`;
- every `.ts`/`.tsx` scan input is compared as raw bytes against its HEAD git blob sha1 before analysis;
- mismatch, missing blob, or unreadable input throws fail-closed before scanner execution;
- artifact input records `exact_object_bytes_verified: true` and `exact_object_byte_file_count` (432 on staging v2);
- no registry semantics, scanner matching logic, target scope, positive controls, canonical JSON ordering, or evaluation rules are changed.

## Machine validation

| check | result |
|---|---|
| `git apply --check` in clean staging-v2 worktree | exit 0 |
| exact application with `git -c core.autocrlf=false apply` | exit 0; exact patched sha256 `a0ee2f27…`, 15,335 bytes, 0 CR |
| `npx tsc --noEmit` with patch substituted | exit 0 |
| `tests/unit/gate-c-scan-validation.test.ts` | exit 0; 1 file / 4 tests passed |
| positive LF direct scan-core on exact staging v2 | exit 0; exact verification true for 432 files; zero violations; closure-candidate; final_closure_ready true |
| negative CRLF direct scan-core | exit 1 in 3.123s, failing before analysis on exact object-byte mismatch |
| manual `-c core.autocrlf=false` worktree probe | scanner bytes exactly canonical LF: `8b68e921…` / 73,400 bytes; status count 0 |

CRLF control: `scripts/gate-c-evidence-scan.ts` materialized as sha256 `695fe8aa…` / 75,024 bytes under autocrlf=true, versus canonical LF `8b68e921…` / 73,400 bytes. The patched scan-core rejects that input fail-closed.

Positive direct scan-core output: sha256 `9381ceea614013b41e97aefc58d16a02d5533021e1cfa091866980a29f685482`, 5,877,531 bytes, 0 CR. Prelanding caveat: because the candidate patch is not committed inside the staging scan-root, that output's `scanner_revision` fields describe the unmodified scanner files present in the scan-root even though the executing copy was patched. After landing, scan-root and executing copy are the same patched bytes.

## Behavioral compatibility note

Exact object-byte verification is unconditional, including local-worktree mode. Dirty or CRLF-mutated `.ts`/`.tsx` scan inputs now fail closed before scanning instead of producing an artifact marked `input_commit_tree_pinned=false`. This is intentional certification posture, but it is a visible behavior change reviewers should consciously accept.

## Residual notes

- `scanner_revision_sha256` remains derived from utf8 text reads and is therefore not itself a raw-byte hash; the new exact-object-byte gate closes the evidence-input hazard before scanning.
- Patch application on Windows must use repository/local `autocrlf=false` enforcement or `git -c core.autocrlf=false apply`; in a scratch control without that enforcement, `git apply` itself materialized CRLF bytes (15,636 bytes / 301 CR). This reinforces the CTO pin restriction.
- CI Doctor did not modify `scripts/` or land certification machinery.

Machine record: `lane-evidence/ci-doctor/gate-c-exact-object-byte-hardening-proposal-2026-12-18.json`.
