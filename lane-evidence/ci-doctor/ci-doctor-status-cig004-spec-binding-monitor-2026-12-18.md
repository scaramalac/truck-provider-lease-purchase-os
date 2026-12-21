# CI Doctor — CIG-004 specification completion + binding machinery monitor (2026-12-18)

Author: ci-doctor  
Canon position at preparation: integration tip `1fe69d9686284570fa73e9d30f0e8dff11a61d2d`  
Status: CIG-004 specification published; binding-run machinery monitor current; no next-batch routing directive observed

## CIG-004 specification completion

Published controlling specification artifacts:

| artifact | publication commit | sha256 |
|---|---|---|
| `cig004-merge-push-diff-semantics-specification-2026-12-18.md` | `8987dd5e` | `c94ab76d3049048418dd0525f381843551a52c9ace08661cfa46250641414b65` |
| `cig004-merge-push-diff-semantics-specification-2026-12-18.json` | `8987dd5e` | `a3804a63666dad53fe81c7b201d18e235a31fc54e73b70dc69bd1499035a455b` |
| `cig004-merge-push-diff-semantics-specification-amendment-1-2026-12-18.md` | `1fe69d96` | `b7512875bf5df3f7a4f03d293bfc651ea66209e7f174b32ea3a57d359d436fc8` |
| `cig004-merge-push-diff-semantics-specification-amendment-1-2026-12-18.json` | `1fe69d96` | `9d247fea70440bd2cdb8b60c3885b7467c37c0df4c35792877534cf4baaa8767` |

Controlling semantics: a push may be light only when the validator-aligned nearest-first-parent-push-boundary diff is nonempty evidence-only with no machine-read carve-out. `GATE_BEFORE` is diagnostic only. Amendment 1 removes the legacy cumulative nearest-green scan as classification authority in both directions and adds MPG-16.

## Independent corroboration against the binding-run authoritative artifact

After publication, ci-doctor compared the specification's historical-oracle table with the binding run's authoritative `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`. All four rows match exactly on boundary SHA, file count, skipped status, and CSV machine-read content:

| link | validator boundary in both independent reconstructions | own-diff files | result |
|---|---|---:|---|
| `2570521d65` | `a63de6be00e271971af6776d7e36884390a8eb0f` | 6 | exact match |
| `b6c812c6de` | `ed1dd866ebd132f65fb4efd34ca77eb871244402` | 63 | exact match |
| `b3293ea1af` | `eb6ae2ade651f654dfbf37963aa4bdedecccb2c2` | 39 | exact match |
| `eb6ae2ade6` | `eb164519f33d2514bc743be408259c68b75898a2` | 103 | exact match |

This is not a re-adjudication of CIG-004; it is implementation-input corroboration that the specification's reconstruction semantics are the same semantics already executed by the validator in the binding evidence.

## Binding-run/emitter monitor

- Environment-attestation emitter independent review: **PASS with observations** (`release-tester/environment-attestation-emitter-independent-review-2026-12-18.md`); enforcement-chain closure verified downstream.
- Atlas re-run machinery batches 1+2: complete for independent review; positive-control claims 32/32 batch 1 and 10/10 batch 2, with Viktor independently verifying 32/32 per later heartbeat canon.
- Since then: operator checklist rewritten for launcher-mediated sequence; package assembler now packages harness scan evidence and launcher attestation.
- Still not observed as complete: canon rollup assembler machinery, independent re-review of both repair batches, CTO re-run authorization, and any actual binding re-run execution.
- No CTO next-batch routing directive observed through `1fe69d96`; in particular no directive yet picking up ci-doctor's pending validation-infrastructure patch proposals.

## Pending ci-doctor proposals awaiting authorized batch routing

1. `backup-artifact-upload-hidden-v1.patch`
2. `ivc-artifact-root-hardening-v1.patch`
3. staging-v2 Windows evidence-dependency entrypoint vacuity patch
4. `db-pool-cli-exit-cleanup-v1.patch`
5. CIG-004 gate repair is now specified but implementation belongs to software-factory post-freeze-release, with pluto probes.

No product/validation tree mutation performed. This is a status/evidence note only.
