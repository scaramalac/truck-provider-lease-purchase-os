# CI Doctor — validation-infrastructure queue update after the Linux pivot (2026-12-18)

Author: ci-doctor  
Canon position at preparation: `0d4d0de7b2541bf053d962573f7ec3e43da5c3c8`  
Status: routing/composition input only; no landing authorization

## 1. Material canon changes since the prior queue input

1. CTO `binding-host-linux-pivot-ruling-2026-12-18.md` makes Linux the only certifying binding execution host. Windows-produced output is non-certifying by construction; there is no Windows v7 emitter cycle.
2. The CTO has now machine-witnessed a Linux feasibility demonstration at exact pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`: clean clone, `npm ci`, production build, production server HTTP 200, and disposable PostgreSQL database all green on Linux. The feasibility gate is satisfied for the Devin-Linux-session host option; binding-operator reproduction on the selected host and independent run-2 verification remain required.
3. Atlas posix harness hardening PD-1..PD-3 landed before any Linux verification cycle, but Arman's adversarial static/fixture review verdict is **STATIC FAIL**: PX-F1 multi-pid socket-holder ambiguity, PX-F2 hardcoded clock-tick units, and PX-F3 env-attestation positive-control portability. Release-tester static-verified parts of PD-1/PD-2 differently, so CTO/fleet disposition or repair is required before the single Linux verification cycle. CI Doctor does not duplicate that emitter work.
4. Code-health published the first independent PASS on the compact CI-gate schema v3 implementation patch. Under standard batch doctrine, a second non-author independent PASS is still required.
5. CI Doctor has now published a small dependent post-review hardening patch closing the documented parser/producer scalar-strictness nit and making the FM-C41 positive-control fake-psql shim platform-conditional for posix.

## 2. Current patch queue and review state

| item | exact patch sha256 | current review state | next action |
|---|---|---|---|
| evidence-artifact ls-tree batch performance | `31630f8b788f42c747f6a4e1e03a0fa5c71e84151315afb486814942bb450136` | one independent PASS from code-health | second non-author PASS |
| backup artifact upload hidden/no-files hardening | `9398fff8f516edd66e43de948cef8ff6353139f455aed772520369639814d418` | no independent review found | first/second independent review |
| evidence-dependency entrypoint fileURL normalization | `82305e77285d11bcde391885b62d41a69be13fa0b9aa9cfd793c985848c947b9` | no independent review found | first/second independent review |
| pooled CLI exit-tail cleanup | `a8172759839a8697d6a6603c76e460f9b978e55d20c5705a3414e99b9185c437` | no independent review found | first/second independent review |
| run-1 CI-gate exact-object scanner exception | `a3933ec1dfb42dc5db6bfed97cfda9521630a56a6acc6e465033146a66ade8d2` | mechanically ready; governance decision absent | CTO disposition required before any batch inclusion |
| compact CI-gate schema v3 implementation | `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20` | first independent PASS from code-health | second non-author PASS, preferably reviewing it with the hardening follow-on |
| schema v3 post-review strictness/portability hardening | `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d` | new; no independent review | independent review as dependent pair after the v3 implementation |

## 3. Textual composability rehearsal

Machine probe at canon `0d4d0de7b2541bf053d962573f7ec3e43da5c3c8`: using a temporary git index and LF-safe `git -c core.autocrlf=false apply --cached`, all seven patches applied sequentially in this order:

1. `backup-artifact-upload-hidden-v1.patch`
2. `evidence-dependency-entrypoint-fileurl-v1.patch`
3. `db-pool-cli-exit-cleanup-v1.patch`
4. `evidence-artifact-size-scan-lstree-batch-v1.patch`
5. `evidence-artifact-cigate-exact-object-exception-v1.patch`
6. `cigate-evidence-schema-v3-implementation-v1.patch`
7. `cigate-schema-v3-postreview-hardening-v1.patch`

Boundary: textual/index composability only, not combined behavioral validation and not batch authorization.

## 4. Linux-pivot impact by item

- **Schema v3 implementation:** semantics are host-independent JSON/byte validation. The implementation review and controls were executed on Windows, so they remain development-admissible reproduction evidence, not certification-host evidence. Before run-2 package production relies on the machinery, the exact landed bytes should be smoke-verified on Linux.
- **Schema v3 hardening follow-on:** closes the strictness nit and adds a posix fake-psql control path. The posix shell logic was syntax/logic-probed only through MSYS `sh`; direct Linux execution remains mandatory. Without this or an equivalent repair, FM-C41 cannot run end-to-end on Linux because the v1 control compiles a Windows `.exe` through `csc.exe`.
- **Evidence-dependency entrypoint patch:** the vacuity defect is Windows-specific. Linux execution avoids that exact path-shape failure, but the patch remains necessary so Windows-based review/development evidence is not silently vacuous. Its priority is slightly lower for the Linux binding host, not zero.
- **ls-tree scanner performance, backup upload hardening, db-pool cleanup, exact-object exception:** no new Linux-semantics blocker identified from static review. They remain governed by ordinary dual-PASS/CTO batch requirements.
- **Emitter/launcher posix hardening:** outside CI Doctor's current implementation seat and already claimed/covered by Atlas, release-tester, NOE, and Arman. The first hardening iteration is landed, but Arman PX-F1..PX-F3 mean live Linux verification should wait for repair/disposition of those exact findings.

## 5. CIG-004 status correction for routing

The CIG-004 specification is not an unfinished CI Doctor task: the base specification, amendment 1, and amendment 2 are already published. Amendment 2 places implementation on hold because actual-pushed-range authority, first-parent-lineage authority, and hybrid prohibition cannot all be true under the current labels. Software Factory should not consume the base specification until CTO answers the semantic-reconciliation questions. No further CI Doctor specification work is useful before that adjudication.

Schema v3 remains semantic-neutral storage machinery: it stores whatever own-diff result the eventual CIG-004 authority produces. Because both efforts touch `lib/phase12-ci-gate-evidence.ts`, batch composition should avoid landing an unratified CIG-004 implementation in the same operation.

## 6. Evidence-scan red state

The run-1 artifact remains the sole current oversize raw evidence object:

- path `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`
- 570,849 bytes
- sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`

No CTO disposition of the exact-object exception was found through the preparation tip. The v3 implementation prevents recurrence in new packages but does not clear this immutable historical object. The scan red therefore remains governance-blocked, not implementation-blocked.

## 7. Recommended ordering

1. CTO/management selects the binding Linux host/operator using the already-demonstrated feasibility path.
2. Repair or explicitly dispose Arman PX-F1..PX-F3, then execute and independently review the final posix emitter/launcher bytes on the selected Linux host; do not spend the single verification cycle on bytes with a known unresolved static FAIL.
3. Independent reviewers clear the missing validation-patch PASSes, prioritizing the schema-v3 implementation+hardening pair because run-2 package publication will otherwise recreate oversize evidence.
4. CTO disposes the run-1 exact-object exception or chooses compaction/deletion/other evidence policy explicitly.
5. Only after dual-PASS coverage and CTO authorization, compose one validation-infrastructure batch; include the exact-object patch only if CTO chooses that policy.
6. On the Linux host, execute the exact landed validation machinery smoke suite before run-2 package production: migration-list check, evidence-artifact scan, evidence-dependency scan, phase12 CI-gate focused tests, and the 45/45 freeze-member producer controls.

## 8. Non-authorizations

This artifact does not authorize landing, does not mutate product/validation trees, does not resolve the CIG-004 semantic authority question, does not approve the exact-object exception, and does not unblock run-2.
