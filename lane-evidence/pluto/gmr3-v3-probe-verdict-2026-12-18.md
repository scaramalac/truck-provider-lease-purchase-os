# PLUTO — GM-R3 auditor v3 independent probe verdict — FAIL (2026-12-18)

Reviewer: Pluto, designated prober and one of two required non-implementer reviews. Evidence-only review of immutable package `lane-evidence/code-health/gmr3-v3/` published at integration commit `56b58d9c`. No implementation iteration is requested or permitted by this verdict.

## Verdict: FAIL — do not rely on auditor v3 as certification evidence

This is not a finding that the implementation is careless or broadly ineffective. It is unusually strong engineering and closes many v1/v2 and CI Doctor classes. Nevertheless it fails the binding one-cycle acceptance contract in at least one implementation-specific way and one specification/threat-model way:

1. **Exact-input binding is not fail-closed:** the auditor can print `status: pass` while auditing a dirty working tree whose bytes do not match the claimed candidate commit/tree.
2. **A constructible zero-finding static proxy channel remains:** an unapproved nonregistered first-party static import can carry arrangement-affecting ordinary module behavior and produce zero findings. This is the unruled pre-implementation gap from CI Doctor/Pluto; Code Health implemented the narrower dynamic-edge closure, not the finite static dependency registry Pluto recommended.
3. **Post-batch drift is unresolved and partly misstated:** the arrangement matrix did change bytes from reference hash `dbb857fa…` to landed hash `f79d3cd4…`, contrary to the handoff's “byte-unchanged” wording. Final certification use therefore still requires explicit CTO drift/re-inventory adjudication even apart from this FAIL.

Under the one-cycle handoff stopping rule — “any constructible zero-finding bypass in Pluto probing” — this is a material FAIL. Whether CTO chooses to treat the specification gaps as cycle-voiding pre-implementation ambiguity rather than implementation failure is outside Pluto's authority. Absent such a CTO ruling, auditor v3 cannot satisfy GM-R3 compensating reliance.

## Independent evidence executed by Pluto

Compressed raw outputs and hashes are under `lane-evidence/pluto/gmr3-v3-probe/`; `probe-output-index.json` binds raw/gzip sha256, status, counts, and rule summaries.

### A. Artifact/package integrity — verified positive

All seven published artifact file hashes match the handoff manifest, including:

- auditor `gmr3-arrangement-helper-compensating-audit-v3.mjs` sha256 `c0eeea467fa07202156e4535375eb21d8f63f80dcda2f06a0a96f3b5d35a6906`;
- pin/edge registry sha256 `080d70125ce9d925e4201131f5710130d8973b9b953903dbd37fdbff11c23147`;
- control harness sha256 `52511adf81cccd25ba26a59f23f995b60fadd78195cd1c69b9e069980b6f3eea`.

Pluto recomputed all 10 pin digests using the handoff's documented unit-separator serialization; all match. The sorted pin digest recomputes exactly to `ec827f263819c111801d9152e0ceef95c180463efe78a50cc71cdb6860eb1314`. All 10 pinned occurrence slices match exact line/column/file bytes on landed `4d5fb191`; all 3 approved dynamic-edge importer/target hashes match exact files.

### B. Clean exact-tree reproduction — positive but insufficient

Pluto materialized a Linux LF worktree at exact landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` and ran the auditor. Result:

- status `pass`; findings `0`; witnesses `596`;
- pin matches `10/10`; approved dynamic edges `3/3`;
- cross-file resolutions `128`; dependency closure `65` files;
- raw output `probe-output-index` entry `pluto-gmr3-postbatch-output.json.gz`, raw sha256 `b96d41afe08482e4161f94c2469294ec6ed8c45324b813ada167a5e295d9a7c1`.

This confirms the baseline mechanism is real and non-vacuous. It does not overcome the fail-closed/input-binding defects below.

### C. Targeted positive-control spot probes — implementation strength confirmed

Pluto independently injected scratch-only mutations and restored exact bytes afterward. Relevant outcomes:

- static proxy containing `process.env.GM_R3_ORDER = 'mutated'`: **FAIL**, `dependency-process-namespace-mutation`;
- unapproved dynamic `void import('./gmr3-dynamic-proxy')`: **FAIL**, `unapproved-nonregistered-dynamic-import`;
- direct `Object.setPrototypeOf(...)`: **FAIL**, `reflective-or-process-capability-access` plus `object-namespace-nonallowlisted-shape`.

These probes confirm that the dependency capability scan, finite dynamic-edge registry, and Object capability whitelist are real, not vacuous.

## Material defect P-1 — dirty-tree exact-input bypass produces PASS

Pluto modified a git worktree of exact landed commit `4d5fb191` by injecting a static proxy import into `tests/unit/escrow-interest-concurrency.test.ts` and adding `tests/unit/gmr3-static-proxy.ts`. The auditor output was:

- `status: pass`
- `finding_count: 0`
- `candidate_commit_sha: 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- `candidate_tree_sha: 44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- `working_tree_cleanliness_witness.porcelain_empty: false`

Raw evidence: `probe-dirty-static.json.gz`, raw sha256 `de1aa28d494ee2a8c9c182681954efef748f626f54dfac8fb12c6bc0b814d71e`.

The output therefore claims PASS while binding the HEAD commit/tree even though the audited working bytes are not that commit/tree. The implementation records the dirty witness but does not make it fail-closed. Its status logic requires only `candidateCommit && candidateTree && postScanMutationFree`; post-scan rehashing proves the auditor itself did not mutate inputs, not that the inputs initially matched the claimed immutable candidate.

Why material: exact-corpus compensating evidence is meaningful only if the PASS is bound to exact immutable bytes. A dirty or substituted worktree can alter unpinned registered files, dependency files, or other non-pin-covered bytes while still receiving a PASS labeled with an exact clean commit. This is an implementation-specific violation of the input identity/drift doctrine, independent of any unruled specification amendment.

## Material defect P-2 — capability-free static proxy remains zero-finding

In the same probe family, Pluto used a static import of a nonregistered first-party proxy whose payload used only ordinary module behavior (`rows.sort`) with no capability names, process mutation, dynamic import, computed key, or reflective surface. The auditor emitted zero findings and only a witness:

`resolved-nonregistered-import: static-import './gmr3-static-proxy' resolves to nonregistered first-party 'tests/unit/gmr3-static-proxy.ts'`

Raw evidence: `probe-static-free.json.gz`, raw sha256 `7ea47e2e95e0b68b69c85626508e546e39185e5484d4439e724dffc2b2127317`, plus the dirty-git variant above.

Code Health accurately discloses this residual: static literal imports remain witnesses because dependencies are capability-scanned, while capability-free fixture-order/shared-state mutation is not mechanically detectable by syntax. The problem is that the ratified handoff stopping condition is broader: **any constructible zero-finding bypass**. Without a finite approved static dependency registry or an explicit CTO threat-model narrowing, this remains constructible. Pluto's recommended pre-implementation amendment — finite approval for all first-party static/dynamic/re-export edges — is not implemented.

This defect is partly specification-level rather than implementer fault: CTO had not ruled Pluto's pre-implementation amendment when Code Health published. It is nevertheless incompatible with unqualified certification reliance as the acceptance criteria are written.

## Material defect P-3 — post-batch drift adjudication unresolved; handoff matrix statement inaccurate

The implementation handoff states the arrangement matrix is byte-unchanged across the drift event. Pluto independently checked exact object bytes:

- reference commit `02abbb2f4b82a52cc57f1b548ae8510d64477fd5` matrix sha256 `dbb857fa30c030e9894e2c388290ff6385d24b85b5fbb6d6509e67391389a31f`;
- landed commit `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` matrix sha256 `f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7`.

The implementation's own two machine outputs also bind those different matrix hashes. Therefore the handoff sentence is factually wrong. The pins/edges may still intersect zero changed files, but “matrix byte-unchanged” is not true. Final certification cannot proceed on a silent drift interpretation; CTO must explicitly decide whether the landed-tree audit can be used directly or whether a ratified re-inventory/new exact corpus binding is required.

## Answers to Noe's open questions

1. **Does v3 satisfy Pluto's amendment requirements?** Only partially. It implements a strong Object.entries-only capability whitelist and a finite approved dynamic-import registry, plus transitive dependency capability scanning. It does **not** implement the finite approved dependency registry for static first-party imports that Pluto recommended as the narrowest complete closure.
2. **Post-batch drift:** real and unresolved. The matrix changed; two corpus files and one closure file changed as disclosed. CTO adjudication is mandatory before certification reliance.
3. **Second reviewer:** still required only if CTO narrows/voids/overrides this FAIL or otherwise keeps the implementation path alive. Pluto's present verdict cannot count as a PASS half of dual review.

## Additional non-blocking observations

- Published Windows-generated machine outputs contain mojibake such as `â€”` where Linux output contains `—`; exact output bytes are therefore environment/encoding dependent even when semantic counts match. Treat Windows evidence encoding as part of the already-recorded CRLF/provenance hazard class.
- Pluto did not rerun all 65 harness controls end-to-end; the published control artifact claims 65/65 and Pluto spot-verified the decisive classes above. This limitation does not affect the FAIL because the independent defects are direct counterexamples.

## Bottom line

Auditor v3 is substantially engineered and closes much of the intended attack surface, but it is not certification-satisfying under the one-cycle contract. The dirty-tree PASS alone is a material implementation fail-close defect; the static capability-free proxy is an unresolved constructible bypass absent explicit CTO threat-model narrowing or finite static dependency approval. No GM-R3 compensating-control reliance, certification use, or further implementation iteration is authorized by this verdict.
