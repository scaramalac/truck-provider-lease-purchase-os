# CI Doctor — integrated-validation artifact-root reproduction on Windows (2026-12-18)

**Status: machinery diagnosis, non-certifying rehearsal.** This resolves the open question in release-tester `pack-collection-rehearsal-landed-4d5fb191-2026-12-18.md` about systematic "unreadable for independent recomputation" findings.

## Immediate operator answer

`--artifact-root` means the **bundle root** — the directory containing both `integrated-validation-pack.json` and `artifacts/` — not the inner `artifacts/` directory.

Correct shape:

```text
--artifact-root /path/to/pack-output
```

Incorrect shape that reproduces the systematic unreadable findings:

```text
--artifact-root /path/to/pack-output/artifacts
```

## Exact Windows reproduction

Environment/provenance:

- exact candidate checkout `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- clean non-shallow worktree, `core.autocrlf=false`
- Windows host, Node/tsx from the same dependency installation
- authority artifact was explicitly self-designated rehearsal input, not CTO authority and not certification evidence
- matrix bytes exact canonical blob: sha256 `973430f7c69ab5de63e1cc8198f349d58cb8155052977ae4bb12e295cc23aeef`, 31,713 bytes, 0 CR bytes

Collector result:

- exit 0
- pack sha256 `9ebc92ceed86df8ea9f3cc58c20d9cf5f6c0d29ba682b281922b25f1efc99fb6`, 40,354 bytes, 0 CR bytes
- 32 probes: 2 pass, 29 inconclusive, 1 fail (`product-evidence-surface-separation`), matching the expected host/integration-tree rehearsal posture
- post-emission worktree clean

## A/B validator result

| artifact-root input | unreadable artifact findings | hash mismatches | finding count | interpretation |
|---|---:|---:|---:|---|
| correct bundle root `../pack-output` | **0** | **0** | 88 | all artifact bytes readable and hash-exact on Windows |
| wrong inner directory `../pack-output/artifacts` | **65** | **0** | 155 | exactly reproduces the systematic IV-PROVENANCE / IV-CONTROLS / IV-ARTIFACTS unreadable class |

Wrong-root distribution: `IV-PROVENANCE` 2, `IV-CONTROLS` 61, `IV-ARTIFACTS` 33, plus the same underlying completeness/control findings. Correct-root distribution: no `IV-PROVENANCE` and no `IV-ARTIFACTS` findings at all; remaining failure is doctrinally correct non-certification because host/cloud probes are inconclusive, the integration tree carries lane-evidence without acceptance input, and RT-G24V-01 lacks a machine-readable disposition.

## Conclusion

This is not evidence of CRLF mutation in collector-written artifact bytes. In this controlled Windows run, every artifact was readable and hash-exact when the correct bundle root was supplied. The observed failure mode is artifact-root path semantics/operator-invocation ambiguity. Because release-tester did not publish the exact validator invocation, this does not accuse that lane of a specific wrong command; it does exactly reproduce the reported symptom class with the wrong inner directory and eliminate it with the correct bundle root.

## Machinery hardening implication

The validator CLI currently documents only `--artifact-root <dir>`. That label is ambiguous enough to cause certification-machinery operator error under pressure. A fast-follow should either:

1. rename/alias the input explicitly as bundle root and update usage text; and/or
2. add a fail-fast shape check when the supplied root itself looks like the inner `artifacts` directory, explaining that the bundle root is required.

This is validation-machinery hardening only; it does not change probe semantics or certification rules.

## Evidence artifacts

- collector stdout: `lane-evidence/ci-doctor/ivc-windows-artifact-root-collector-stdout-2026-12-18.json`, sha256 `0c1b3e3cc344b2bb9b44cc89e9400c7ee2a8ed4228b794b77e18a189c655afb8`
- correct-root validator output: `lane-evidence/ci-doctor/ivc-windows-artifact-root-correct-validator-output-2026-12-18.json`, sha256 `80f4b14f3b9825e2fce1bfd2529d52c4c6ca29f0ec397c99e30327d0c6637ec4`
- wrong-root validator output: `lane-evidence/ci-doctor/ivc-windows-artifact-root-wrong-validator-output-2026-12-18.json`, sha256 `2272e8d7b1223b09878a40f3544a9d6a63b143fd19b035134c105c0c30f6ead0`
- machine record: `lane-evidence/ci-doctor/ivc-windows-artifact-root-reproduction-2026-12-18.json`
