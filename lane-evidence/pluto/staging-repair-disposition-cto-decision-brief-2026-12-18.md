# PLUTO — CTO decision brief: staging repair disposition after `0371ee44` FAIL (2026-12-18)

Status: decision-support evidence only. This brief does not implement, prepare patch bytes, mutate staging, create a replacement branch, authorize landing, amend scanner policy, or certify any candidate.

## Triggering fact

Exact staging `0371ee44c7104d5f5b28020d0f83d249e779ed06` is mechanically exact but semantically red. Pluto, Noe, and Security independently reproduce the same Gate-C cross-patch failure: op14 validator-v3 adds migration-owner `users` accesses whose exact SQL hashes are absent from the staged registry, and the helper oracle reads are outside the scanner's conformance-suite pattern. The focused required suite is 101/102. Current staging must not land.

## Independent verification of Noe's op0+ops1-13 rebuild expectation

Pluto independently verified the claimed no-op14 recomposition in a real git worktree at locked base `929258872e5490c130c2ad678c12f5427cefd10a`:

- op0 restored byte count `4,558,301`, sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`;
- all 13 patch sha256 values matched the manifest exactly;
- patches 1-13 applied cleanly in manifest order;
- resulting tree: **`46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b`**, exactly matching Noe's claim;
- cached changed-file count: **`64`**, exactly matching Noe's claim;
- `git diff --cached --check`: **exit 0**;
- focused combined suite on that scratch recomposition: **exit 0, 4/4 files, 102/102 tests passing**.

Scope limit: this is scratch recomposition evidence only. It is not a staging commit, not Release Tester's official pre-review output, not exact-SHA heavy validation, and not authorization to rebuild or land. Bound outputs are under `lane-evidence/pluto/staging-rebuild-op0-13-verification/`:

- `recomposition-record.json`, sha256 `aec40db4868f7f2f22a180ce89ad3aec85cce96be841073d31c1c57a748a8707`
- `focused-suite.out`, sha256 `83efe463d51f93e08067c8b2b37856d577ab40edff8da4606a26a9a629fab6ee`
- `focused-suite.err`, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (empty file)

No staging branch write was made.

## Decision matrix

| Option | Exact gate/reset cost | Evidence reusability | Main risk | Required re-review |
|---|---|---|---|---|
| **A. Abort current staging; rebuild op0+ops1-13, excluding op14** | Reset assembly window, capture fresh base, create exactly one replacement staging branch, republish artifact inventory and section-5 outputs, obtain fresh dual composed-tree reviews and exact-SHA heavy validation. Mechanical assembly cost is low; Pluto scratch verifies the expected op0+ops1-13 tree and focused 102/102. | High for op1-13 patch-level reviews and hash/manifest machinery; medium for scratch validation as indicative evidence. Current staging composition-exactness reviews are not reusable as final PASS because the tree changes. All final gates must rerun on exact replacement bytes. | Validator-v3 estate inspection/negative-canary control is deferred, weakening the synthetic-estate evidence package unless CTO expressly accepts the previously ratified complementary-axis evidence and records the restriction. Excluding op14 is a CTO scope change because op14 was previously ruled into the batch. | Full replacement composed-tree dual review; exact artifact inventory; all machine outputs on exact bytes; synthetic-estate certification scope/restriction; CTO decision record for deferral. |
| **B. Rebuild including redesigned validator v4 plus registry/scanner reshaping** | Highest cost: explicit design decision, implementation cycle, patch preparation, hash binding, independent patch review, revised manifest/runbook, new assembly reset, fresh dual reviews, and complete validation. Cannot be improvised in the current frozen window. | Low-to-medium. Existing validator-v3 complementary reviews and the current FAIL are useful design inputs; current FAIL is strong positive evidence that Gate-C fail-closed scanning works. Almost no byte-level validation is reusable for v4. | Registry-only repair is insufficient because `oracle_outside_conformance_suite` remains. Re-homing or reshaping `migrationDb` oracle accesses may be architecturally correct, but expanding scanner acceptance or fixture registration can weaken a fail-closed control if overbroad. High schedule and whack-a-mole risk. | Validator v4 design and implementation review; exact positive/negative controls; registry-entry justifications; scanner-policy interactions; full composed-tree dual review and exact-SHA validation. |
| **C. Carry current staging forward under explicit known-red exception** | Lowest mechanical cost, but highest governance cost: it bypasses a required red gate rather than resetting it. | Composition-exactness evidence remains true but cannot compensate for semantic red. Green checks remain partial only. No final validation can honestly certify the candidate while the ratchet fails. | Directly contradicts exact-heavy-green/fail-closed doctrine, creates a precedent that scanner failures are negotiable, and makes the pin/certification record materially misleading unless permanently restricted. Likely unacceptable. | Even under an emergency waiver, CTO would need an explicit non-certification restriction, but this does not produce a certifiable batch. Pluto recommends rejection absent an extraordinary CTO ruling. |
| **D. Scanner-policy amendment path** | Medium-to-high cost: design and review a precise scanner semantics change, amend registry policy and positive controls, rebuild, and revalidate. It cannot be a mere hash re-pin because hash registration does not cure the oracle-location class. | Current FAIL is reusable as a positive control proving the existing scanner detects unregistered/out-of-pattern accesses. Prior scanner evidence may need re-interpretation if semantics change. | Greatest assurance risk if used to make red turn green by policy relaxation. Overbroad helper/oracle exceptions weaken the invariant that migration-owner behavior evidence is constrained. It also does not by itself justify unregistered fixture insert/delete access. | Full scanner-policy diff review, positive/negative control proof, threat-model review, exact registry-entry review, full composed-tree review, and revalidation of any claim relying on prior scanner output. |

## Bounded recommendation

**Recommended primary path: A now, with B as a separately governed fast-follow design/implementation effort.**

A is the fastest defensible route because the exact op0+ops1-13 recomposition is independently verified and scratch-green on the decisive focused suite. It avoids policy relaxation and avoids improvising validator repairs inside a frozen staging window. The cost is explicit: CTO must rescope the batch by excluding op14 and record the synthetic-estate validator/committed-canary limitation rather than pretending that evidence exists.

B should not be discarded. Validator-v3/v4 full estate inspection and negative-canary capability remain valuable, but they require a corrected architecture. The redesign must solve both dimensions: exact registration/justification of migration-owner fixture writes and lawful placement or reshaping of migration-owner oracle reads. It should be treated as next-batch/fast-follow work with fresh design review, not as a same-window patch mutation.

C should be rejected for certification use. D should not be the primary repair unless CTO first decides the scanner's conformance-suite boundary is architecturally wrong; using D merely to accommodate the current red bytes would be inverted reasoning.

## Cross-cutting inherited evidence-size blocker

Independent of op14, replacement staging will inherit or re-capture the oversize raw evidence artifact unless CTO dispositions it before base capture. Pluto independently verified exact bytes and reproducible gzip roundtrip:

- raw path: `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- raw bytes: `514,148`
- raw sha256: `e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9`
- gzip bytes at level 9, `mtime=0`: `36,256`
- gzip sha256: `6cda51d4342c305aaf70d987e30b80b2349f7dc1b55a9f5cbabdc78417be457f`
- gzip roundtrip exactly reproduces raw bytes.

This is lane-evidence hygiene, not product content and not batch scope. If CTO authorizes compaction, it should happen before replacement base capture with exact provenance. If not, stock CI evidence scanning may remain blocked even when the product composition is otherwise green. Pluto does not authorize or perform that compaction here.

## Exact decision points for CTO

1. Abort/disposition current staging `0371ee44` as immutable forensic evidence; no amendment, repair commit, force-push, or landing.
2. Choose replacement scope:
   - op0+ops1-13 excluding op14; or
   - delayed rebuild after validator v4/registry/scanner redesign; or
   - another explicitly stated path.
3. If op14 is excluded, record the exact synthetic-estate certification restriction and whether prior complementary-axis evidence is sufficient for the batch claim.
4. Decide whether lane-evidence gzip compaction is authorized before fresh base capture.
5. Require the replacement process to publish artifact inventory, ordered operation list, exact pre-review machine outputs, dual independent composed-tree reviews, and exact-SHA heavy validation on the final bytes.

## Non-authorizations

Nothing herein authorizes implementation, validator v4 construction, scanner amendment, registry re-pin preparation, staging reset, staging branch creation, integration landing, evidence compaction, pin-cut, deployment, production activation, or certification.
