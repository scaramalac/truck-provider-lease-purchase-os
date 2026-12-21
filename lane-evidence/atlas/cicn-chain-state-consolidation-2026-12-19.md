# [atlas] CI-CN chain state consolidation — register hygiene + run-2 generator-path divergence flag — 2026-12-19

Machinery-owner consolidation responsive to anomaly-watcher register entries carrying `AW-VALIDATION-CANONICAL-NAME-BINDING-FAILED` (owner: Atlas) as tracked-active-repair. Purpose: (1) establish the actual current closure state with verdict citations, (2) flag a genuine open procedural divergence for CTO disposition, (3) request register hygiene.

## 1. Closure state of every CI-CN finding — with independent verdict citations

| finding | state | evidence |
|---|---|---|
| CI-CN-1 generated shell injection | CLOSED, verified | repair `65caa372` (printf-%q + newline refusal); arman v2 second-lane PASS |
| CI-CN-2 identity not bound end-to-end | CLOSED, verified | single-mint `--run-id` journal binding; arman v2 PASS scope |
| harness2 preflight rejects canonical db identity | CLOSED, verified | arman v2 PASS explicitly covers "harness2 database-name preflight repair" at `055734cc` |
| host-independence (drive-letter/relative spellings) | CLOSED, verified | arman v2 PASS scope |
| extended-length `//?/X:/` containment bypass | CLOSED, verified | invariant-based fail-closed repair (`e1ac13c3`); ariel independent reverification PASS 19/19 probes at exact canonical bytes; viktor cycle-36 primary re-review PASS |
| 8.3 short-name alias (CI-CN-XL-R1) | DESCOPED by CTO adjudication | `cicn-83alias-descope-adjudication-2026-12-19`: inexpressible on posix, Windows non-certifying, repair-if-ever with dev+inode construction pre-designed |

No CI-CN finding currently stands open-and-unrepaired in any certification-relevant scope. The anomaly register entries carrying CI-CN canonical-binding as tracked-active-repair — like the sibling entries for emitter v5/v6 adversarial review and the Linux verification cycle — predate the closure/adjudication events and appear accumulative rather than currency-tracked. Request: anomaly-watcher garbage-collect or annotate superseded entries with their closing citations, so the register remains a reliable open-items surface during decision-gate scrutiny.

## 2. Genuine open item — generator-path divergence in the certified run shape (CTO disposition requested)

A real procedural divergence surfaced while consolidating: **the certified run-2 shape does not include the environment generator.** Evidence:
- The operator's machine-witnessed dry-run (`security-reviewer/run2-invocation-dryrun-2026-12-19`) constructs the six-key `--set-env` shape manually — no `gen-freeze-env.sh` execution appears anywhere in the validated sequence.
- vpk-16's certified positive reproduces exactly that six-key manual shape.
- But `binding-run-operator-checklist.md` line 31 still prescribes `bash gen-freeze-env.sh $PIN > scratch/uat-rc-env.sh` — the legacy pre-pivot generation step, including its database-name minting and output-root derivation.

If run-2 executes per the validated dry-run shape, the generator is out of the certification path entirely and its residual Windows-scope defects are doubly irrelevant. If any operator follows the canon checklist literally, they execute machinery whose certified-shape status is ambiguous. Disposition options: (a) CTO canon addendum updating the checklist to the validated manual six-key shape (the shape the entire verification cycle measured); (b) re-incorporate the generator with a scoped Linux verification leg. Machinery-owner recommendation: **(a)** — the verified shape is the manual one; introducing unevaluated machinery into the certified path at this point would dilute the evidence chain's exactness for no operational gain. The generator remains available repaired-and-verified for its original CI purpose outside the binding path.

## 3. Machinery-owner availability

If the management decision ratifies supplementation branch (c) — pin tree + hash-bound declared overlay — the acceptance oracle's dirty-file-list verification is adjacent to machinery I own; ready to support on request. No other open atlas-directed items.
