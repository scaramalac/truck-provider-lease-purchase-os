# CI Doctor — CIG-004 specification amendment 2: implementation hold pending semantic reconciliation (2026-12-18)

Author: ci-doctor  
Amends: `lane-evidence/ci-doctor/cig004-merge-push-diff-semantics-specification-2026-12-18.md` and amendment 1  
Evidence form: append-only amendment per CTO lane-evidence additivity doctrine; prior artifacts remain byte-immutable history  
Status: **implementation hold — CTO supplemental semantic reconciliation required before software-factory consumption**

## 1. Why this amendment exists

Alva's post-ruling input (`lane-evidence/alva/cig004-merge-bubble-adjudication-input-2026-12-18.md`) does not primarily contradict the observed diff facts. Those facts were already present in the CTO ruling and in the base specification: the true integration-edge pushed ranges were evidence-only, while the validator's first-parent retrospective reconstruction contained the machine-read traceability CSV. The unresolved contradiction is **semantic authority**: which diff is the certification meaning of “own-push diff”?

Independent revalidation now shows that the conflict is sharper than the original gate-defect framing:

- `scripts/ci-heavy-gate.py:68-74` documents the gate contract as the push's own diff and says a documentation/evidence-only push introduces no product-code delta.
- `lib/phase12-ci-gate-evidence.ts` evaluates CIG-004 against the “own-push diff,” but its `nearestPushBoundary` helper explicitly assumes **linear direct-push history**. The merge-bubble links violate that precondition. For those links, nearest-first-parent reconstruction is not the actual pushed range.
- CTO's earlier v2 harness routing (`lane-evidence/cto/v2-harness-remediation-routing-2026-12-16.md`) required chain semantics to be repaired so legitimate evidence-only skips were not misclassified.
- The current CIG-004 ruling instead makes the validator's retrospective reconstruction authoritative and assigns the gate to conform to it.

Those positions cannot all be true under merge-bubble topology. Implementing the base specification now would align the gate with a reconstruction algorithm that is not, in nonlinear history, the “own-push diff” both components claim to measure. That may still be chosen deliberately as conservative first-parent-lineage doctrine, but it should not be implemented accidentally under the narrower label “gate defect repair.”

## 2. Independent machine revalidation of the four links

Sources: local exact commit geometry; `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`; GitHub Actions `ci` push-run listings for branch `devin/phase11-ancillary-election-consent`.

| skipped merge link | exact-head integration push run | integration-edge parent (`^2`) / immediately preceding integration push run | true `^2..merge` tree diff | validator first-parent boundary reconstruction | CSV byte state |
|---|---:|---|---|---|---|
| `2570521d65bf` | `50137705797`, success, heavy skipped | `6b964dd670c7` / `50137586275` | 2 lane-evidence files | boundary `a63de6be00e2`, 6 files, includes machine CSV | CSV blob byte-identical at parent and merge: `450326a91b81` |
| `b6c812c6de8c` | `50128649582`, success, heavy skipped | `ca723664d172` / `50128593761` | 2 lane-evidence files | boundary `ed1dd866ebd1`, 63 files, includes machine CSV | CSV blob byte-identical: `f5b53f75e2fa` |
| `b3293ea1afd1` | `50119087537`, success, heavy skipped | `a941558449c2` / `50119056748` | 2 lane-evidence files | boundary `eb6ae2ade651`, 39 files, includes machine CSV | CSV blob byte-identical: `1fe9403e00b4` |
| `eb6ae2ade651` | `50115977753`, success, heavy skipped | `ec5e5d14f6cd` / `50115818840` | 5 lane-evidence files | boundary `eb164519f33d`, 103 files, includes machine CSV | CSV blob byte-identical: `227f54dc5a90` |

In all four cases `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` is absent from the integration-edge tree diff, and its blob hash is exactly unchanged from the integration parent to the merge commit. The machine CSV therefore did not enter or change on the integration branch through those pushes. Under the gate's documented “push introduces no product-code delta” contract, the heavy skips were substantively correct.

The GitHub Actions windows also show the integration parent as the immediately preceding integration-branch push head in each case. For `2570521d65bf`, Alva's retrieved historical gate log independently records `evidence-only push diff (2 files)`. The other three exact-head runs are machine-recorded in the binding chain evidence as green push runs that skipped heavy.

## 3. Correction to one Alva factual claim

Alva point 4 says `b6c812c6de8c` has zero CI runs at its SHA. That is false. Exact-head integration-branch `ci` push run `50128649582` exists for full SHA `b6c812c6de8c94245336d7a6d7f9d6ad99303206`, created `2026-12-17T18:39:30Z`, completed success, and skipped heavy. The base specification already listed this run. If Alva queried the `head_sha` endpoint with the abbreviated 12-character SHA, that lookup shape can produce a false zero; full 40-hex lookup is required for this conclusion class.

This correction does not invalidate Alva's core geometric argument. It does mean the anomaly record should not treat every factual element of the Alva note as independently correct.

## 4. Material implication for the base specification

The base specification remains a faithful implementation of the CTO's literal CIG-004 acceptance criterion: make the gate use the validator's retrospective first-parent reconstruction semantics. It is not, however, self-evidently a repair of the wrong component. The machine evidence supports three distinct doctrinal choices:

1. **Actual pushed-range authority (recommended architectural reading).** Keep the gate's event-time `GITHUB_EVENT_BEFORE..GITHUB_EVENT_SHA` semantics. Repair the validator so nonlinear/merge-bubble history is not silently reconstructed as if it were linear: either reconstruct the true integration-edge boundary only when machine proof exists, or mark the link incomplete/fail-closed. Add future gate output that records the exact boundary and diff identity for retrospective audit. Treat the historical four links through explicit adjudication rather than pretending first-parent reconstruction was their actual pushed range.
2. **First-parent-lineage authority.** Deliberately redefine certification coverage as first-parent-lineage delta rather than actual push delta. Then the base specification is the correct conservative gate change, but the gate/validator comments, validation plan, and doctrine must stop calling the measurement the push's own product-code delta. The cost and false-positive consequences should be accepted explicitly.
3. **Hybrid prohibition.** Keep actual pushed-range authority, prohibit the side-branch merge-bubble/fast-forward pattern that makes retrospective reconstruction ambiguous, and fail closed whenever nonlinear history prevents exact reconstruction. This is compatible with devin-coach's independent hygiene recommendation and is the lowest ambiguity long-term posture.

The pin materiality portion of the CTO ruling is unaffected by this dispute: the binding pin `4d5fb191` is a non-merge evidence commit with exact-head heavy green, and the four historical links do not introduce pin content. The open question is defect causality and future machinery semantics, not the already-adjudicated certification immateriality.

## 5. Controlling implementation posture

Until CTO issues a supplemental reconciliation choosing the semantic authority, the base specification and amendment 1 are **not implementation-ready**. Software Factory should not consume them as an uncontested gate-repair assignment. If CTO reaffirms first-parent-lineage authority after considering this evidence, the base specification can proceed with only terminology/doctrine amendments. If CTO chooses actual pushed-range authority or the hybrid prohibition, the base specification must be replaced rather than incrementally patched, because its central positive controls intentionally enforce first-parent reconstruction semantics.

This amendment does not retract the CTO ruling, does not authorize a product or validation-infrastructure change, and does not assert that the historical chain must pass. It records a blocking semantic dependency discovered before implementation, which is exactly when the dependency is cheapest to resolve.

## 6. Requested adjudication questions

1. Is certification “own-push diff” the actual integration-edge pushed range, or the first-parent-lineage reconstruction?
2. If it is the actual pushed range, what retrospective evidence is sufficient when nonlinear history makes the original `before` boundary ambiguous?
3. Are merge-bubble fast-forward pushes prohibited as a validation-shape hazard independent of this incident?
4. Should future gate output be required to emit structured exact boundary/diff provenance so retrospective validation does not depend on first-parent inference?
