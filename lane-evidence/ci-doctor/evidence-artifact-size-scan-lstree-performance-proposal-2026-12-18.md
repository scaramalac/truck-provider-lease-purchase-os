# CI Doctor — evidence-artifact size scan Windows performance evidence + post-batch patch candidate (2026-12-18)

Status: **post-batch validation-infrastructure patch candidate only. Not part of staging v2, not a request to mutate frozen bytes, not independently reviewed, and not landing authorization.** Canon at measurement/publication base: `f77b768528d9961f35dcbdaf22c384762b612da1`.

## Problem measured

`scripts/evidence-artifact-size-scan.ts` currently invokes one `git cat-file -s HEAD:<file>` child process for every tracked file under `lane-evidence/` or `docs/evidence/`, including the overwhelmingly common case where the file is below the 500,000-byte policy threshold. On this Windows host at canon `f77b7685`:

- tracked files total: 3,372
- evidence-prefix files requiring size probes: 2,227
- one `git ls-files`: 79 ms
- 100 individual `git cat-file -s` probes: 11,072 ms (**110.72 ms/file**)
- linear estimate for 2,227 evidence files: **246,568 ms**
- one `git ls-tree -r -l HEAD -- lane-evidence docs/evidence`: **297 ms** for the same 2,227 rows

Full scanner comparison on identical canon `f77b7685` bytes:

| implementation | exit | elapsed | output |
|---|---:|---:|---|
| current scanner | 1 | **293,111 ms** | `grandfathered-artifact-mutated` for `docs/evidence/gate-c-final-zero-count-scan.json` |
| patched candidate | 1 | **16,012 ms** | byte-identical stderr |

The failing stderr outputs were exactly byte-identical:

- bytes: 203
- sha256: `89e690654cade7736d34687b1ee7614aad5da08b50cb79effdb46f68893bae95`

The failure itself is expected pre-batch integration state: the Gate-C artifact is still mutated relative to the grandfathered exact bytes until op0 restoration lands. The performance result is the point: same semantic output in **18.3x less wall time** on this host, with the remaining runtime dominated by `tsx` startup and reading the 70 oversize objects.

## Exact staging-v2 positive control of the candidate

On a scratch commit whose tree was exactly staging v2 tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`, the patched candidate produced:

```text
exit 0
evidence-artifact size scan passed: 70 oversize evidence artifact(s) inspected, 3324 tracked files enumerated
```

- elapsed: 18,560 ms on the contended Windows host
- stdout bytes: 110
- stdout sha256: `b8793901569b82ddb7c3077902fb2729338ddbabcae4751b8b594119a7d1472a`
- stderr: empty

This exactly matches Noe's cloud staging-v2 output shape and count (`70` oversize artifacts, `3324` tracked files), while remaining implementer-lane evidence only.

## Patch candidate

Patch artifact: `evidence-artifact-size-scan-lstree-batch-v1.patch`

- patch sha256: `31630f8b788f42c747f6a4e1e03a0fa5c71e84151315afb486814942bb450136`
- patch bytes: 2,320
- LF-only; zero CRLF; zero NUL
- applies with `git apply --check` at canon `f77b7685`: exit 0
- base scanner blob: `ea5e445aa258214e83fce5e5c0b2b383041f7923`
- base scanner exact-file sha256: `468e58ad1d842d1766a4ef672be3a734dc9a5fe801d43efa97234cbe9be74d2e`
- patched scanner blob: `f5bdf02e6d73bb279c57eb0107fa83b231add45e`
- patched scanner exact-file sha256: `492fa3aed062f4ff40f70dbe276bd2f5e9a8e37b2aee7267114a024df5b9812b`
- patched scanner bytes: 13,928

The patch replaces per-file size probes with one NUL-delimited `git ls-tree -r -l -z HEAD -- lane-evidence/ docs/evidence/` enumeration. It preserves the existing committed-HEAD semantics and keeps a per-file `cat-file` fallback for missing, non-blob, or unparseable entries, so batch-enumeration failure degrades to the old slow path rather than silently passing.

## Validation performed

- project typecheck in scratch with the patched scanner: `npx tsc --noEmit`, exit 0
- runtime positive controls execute as part of scanner startup in both failing and passing runs
- exact failure-output equality on pre-batch integration bytes, stderr sha256 `89e690654cade7736d34687b1ee7614aad5da08b50cb79effdb46f68893bae95`
- exact pass output on staging-v2 tree bytes, exit 0, 70 oversize artifacts / 3,324 tracked files
- exact-byte patch generation used canonical `git show` bytes, not Windows CRLF working-tree bytes

## Boundaries / required next steps

This patch must not enter the frozen replacement batch. If CTO wants the improvement, route it as a post-batch validation-infrastructure candidate with independent prelanding review. Additional review should specifically probe:

1. exact output equivalence across pass and fail cases;
2. unusual git object types and missing/untracked evidence files;
3. filenames requiring quoting or non-UTF8 handling (the existing non-`-z` `git ls-files` enumeration already has limitations here);
4. whether a second optimization should batch oversize blob content reads, or whether the narrower size-probe repair is sufficient.
