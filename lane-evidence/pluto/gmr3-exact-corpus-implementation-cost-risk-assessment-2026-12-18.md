# PLUTO — GM-R3 exact-corpus implementation cost/risk assessment for CTO (2026-12-18)

Status: evidence-only CTO decision support. **No auditor v3 implementation, patch preparation, batch action, pin approval, final-audit reliance, or certification is included or authorized.**

## Verdict summary

The exact-corpus restricted path is **technically feasible but evidence-heavy and brittle**. Its implementation is bounded because the current legacy exception surface compresses to exactly **10 pins** rather than hundreds of ad hoc exceptions, but that feasibility depends on exact immutable bytes, exact positions, exact producer rationales, dynamic-import closure, nonvacuous positive controls, and two independent implementation reviews. The largest risk is not coding difficulty; it is **false assurance**: stakeholders may mistake an exact-corpus compensating audit for general JavaScript/TypeScript soundness. CTO should ratify it only if willing to record the restriction explicitly in pin evidence.

## Verified inputs and hashes

```text
restricted redesign specification:
lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md
sha256 7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067

exact-corpus feasibility inventory:
lane-evidence/pluto/gmr3-option-a-feasibility-inventory-2026-12-18.md
sha256 16ee876b4c0fb89e2833407d9b5f8aba6d72bb77599f5c1c2e2b6630a913cd2c

pin producer rationale corroboration:
lane-evidence/noe/gmr3-pin-producer-rationale-corroboration-2026-12-18.md
sha256 71cf7127a5b29a43d7c2fce20650391935213f7249f2965a0e1c45b3894097c5

auditor v1 independent FAIL:
lane-evidence/noe/gmr3-compensating-auditor-independent-review-2026-12-17.md
sha256 c1ddf21262f68d7c22b1585833ff53a659508aae5ab3b7fd38455ad1a937852d

auditor v2 independent FAIL:
lane-evidence/noe/gmr3-compensating-auditor-v2-independent-review-2026-12-18.md
sha256 094b3d797a17852a845dbf187b26c917b39489e5808def2c1eb0de3e5e1387fd

design adjudication:
lane-evidence/pluto/gmr3-compensating-auditor-design-adjudication-2026-12-18.md
sha256 0ce9bdcfc73ca934aa846735a40dc2bd53d4bb4ce99187a8b7124cf89d02af53

pin restrictions draft v3:
lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md
sha256 de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0
```

## Verified failure history

1. Auditor v1 was parser-backed and had useful direct controls, but zero-finding bypasses survived through `globalThis`/aliased receiver forms and write-only computed assignment. Verdict: **FAIL**.
2. Auditor v2 closed the v1 receiver/prototype probes but still failed on:
   - numeric type-confusion: `'__proto__' as unknown as number` could become a runtime `__proto__` computed key while typechecking as numeric;
   - dynamic import of another registered arrangement-helper file bypassing the claimed cross-file boundary. Verdict: **FAIL**.
3. The two v2 residuals are not equivalent in repair difficulty: dynamic-import closure is mechanically bounded; numeric/write conveniences are not generally sound and must be removed in favor of exact pins.

## Cost and risk matrix

| dimension | assessed cost/risk | CTO-relevant implication |
|---|---|---|
| implementation complexity | **moderate**. Core parser/reporting infrastructure already existed in v1/v2. New work is concentrated in exact pin matching, dynamic-import resolution graph, output schema binding, and controls. The risky part is correctness discipline, not implementation size. | feasible in a bounded implementation lane if CTO first ratifies the restricted design. |
| audit runtime/evidence burden | **high evidence burden, low-to-moderate runtime burden**. Read-only static scanning of 17-ish registered helper test files should not dominate runtime, but every output must bind candidate commit/tree, matrix, inventory, auditor bytes, pin registry, controls, environment, and raw/canonical artifact hashes. | cheap to execute mechanically, expensive to certify and review correctly. |
| pin generation burden | **bounded but exacting**. Current corpus has 426 numeric element reads, of which 418 are numeric literals requiring no pin; 8 `winnerIndex`/`loserIndex` uses plus 2 computed fixture positions require pins. Generation must produce exact file hashes, line/column/expression identities, producer identity/rationale, sorted digest, and no unmatched/extra/missing pins. | pin generation is feasible because the exception count is 10, but any generator bug invalidates all reliance. |
| pin review burden | **small but judgment-heavy**. Review compresses to 5 local numeric producer sites plus 2 parameterized fixture control-flow sites. Noe has already corroborated rationales for current bytes, but implementation-time reviewers must repeat inspection on final exact bytes. | dual review is affordable, but prior corroboration cannot substitute for final implementation review. |
| dynamic-import closure risk | **medium**. Literal relative dynamic imports can be statically normalized/resolved; registered cross-file targets can fail. But dynamic/nonliteral/unresolvable/specifier-concatenation/re-export ambiguity must all fail closed. Graph resolution must avoid cycles, symlinks, network access, or runtime execution. | mechanically closable, yet implementation bugs can silently turn failures into witnesses if resolution accounting is weak. |
| false sense of soundness | **highest qualitative risk**. The redesign is explicitly not a general JavaScript/TypeScript proof. TypeScript numeric typing is not runtime proof, write-only primitive mutation is not generally safe, and exact pins are immutable-corpus exceptions. | pin/certification language must say “exact-corpus compensating control only”; otherwise this creates dangerous overassurance. |
| drift invalidation cost | **high brittleness by design**. Any candidate tree, file byte, matrix, path/count/order, pin count/position/expression, auditor byte, fixture byte, or environment-output drift invalidates the audit. No nearest-match interpretation is allowed. | this is correct fail-closed behavior but means small batch/test edits can force full rerun and re-review. |
| independent review effort | **material**. At least two non-implementer reviewers must verify artifact bytes, all pin identities, control outputs, dynamic-resolution behavior, exact dry-run counts, and absence of overclaim. | dual PASS is realistic but must be budgeted as real review work, not a rubber stamp. |
| operational fragility | **moderate-high**. Exactness is intentional, but it couples the audit to positions and bytes. Refactors that are semantically harmless still invalidate pins and prior review. | use only near final-candidate freeze; do not make it a rolling development gate unless regeneration/review workflow is automated. |
| certification dependency | **conditional even if perfect**. The audit can support GM-R3 defer only after final batch landing, exact pack/heavy validation green at the exact consumed commit, execution on that exact tree, and explicit CTO pin-record restriction. | implementation alone does not unblock certification. |

## Alternatives

| alternative | benefit | cost/limitation |
|---|---|---|
| defer GM-R3 reliance indefinitely | avoids false assurance and implementation/review burden | leaves GM-R3-dependent certification scope blocked; exact-corpus assurance remains absent. |
| reopen scanner/matrix control design | addresses root control-design uncertainty rather than compensating around it | larger redesign scope, likely slower and more disruptive to current batch/validation posture. |
| manual exact review only | avoids implementing a brittle auditor; reviewers directly inspect exact corpus and pins | weaker repeatability/machine evidence, easier to miss generated-count drift, heavier human burden each rerun. |
| implement exact-corpus v3 under CTO restriction | gives deterministic repeatable evidence for the exact immutable corpus; bounded pin count makes it feasible | high evidence/review burden, brittle drift invalidation, persistent danger of overclaim. |
| reject compensating-control design | cleanest epistemic posture if CTO will not accept restricted claims | GM-R3 reliance remains blocked or scanner/matrix path must reopen. |

## Bounded recommendation

**Conditionally justified:** implement v3 only if CTO explicitly ratifies the restricted exact-corpus design and accepts that the pin record must name the restriction. The implementation should proceed only as a separate controlled validation-infrastructure artifact, not inside the current batch unless CTO separately scopes it. The pin evidence must state all of the following verbatim or equivalent:

1. exact immutable arrangement-helper corpus only;
2. no general JavaScript/TypeScript soundness claim;
3. numeric TypeScript types are not runtime proof;
4. exact pins are finite legacy exceptions bound to file bytes/positions/expressions/producer rationales;
5. any drift invalidates audit and reliance;
6. auditor output is compensating evidence, not substitute scanner hardening or pack/heavy validation.

If CTO is unwilling to record those restrictions, Pluto's bounded recommendation is **do not implement v3; reject/reopen the compensating-control design**. Implementation under vague or stronger-than-justified wording would create more assurance risk than value.
