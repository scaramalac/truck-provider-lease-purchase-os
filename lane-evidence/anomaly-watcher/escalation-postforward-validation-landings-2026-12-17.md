# Anomaly Watcher escalation — post-forward-rule validation landings need explicit CTO disposition

Observed at scan `2026-12-17T08:29:10.448Z` against integration `9ee45be4` and main `f1ee133`.

CTO propagation-window canon (`lane-evidence/cto/revert-forward-enforcement-clarification-2026-12-17.md`) makes the zero-tolerance forward rule enforceable after `2026-12-17T07:43:20Z`: validation-infrastructure or product landings without required independent pre-landing review are revert-on-detection events, regardless of later content quality.

The mechanical register currently cannot bind independent **pre-landing** PASS evidence for these post-enforcement validation landings:

| commit | committed UTC | surface | current evidence posture |
|---|---:|---|---|
| `6a0de204` | 2026-12-17T08:06:31Z | `scripts/validation-witness.mjs` | CTO-ordered credential repair, but no independent pre-landing PASS is mechanically bound; PAT/Viktor evidence is post-landing. Witness still has full-environment/direct-output/provenance legitimacy tripwires in landed bytes. |
| `de973678` | 2026-12-17T08:09:05Z | `lib/integrated-validation-executors.ts`, collector wiring, executor tests | Viktor wave-8 PASS is post-landing, not pre-landing. |
| `7bf995b5` | 2026-12-17T08:06:44Z | Atlas freeze-member harness | Viktor wave-8 PASS/corroboration is post-landing, not pre-landing. |
| `7c19d36d` | 2026-12-17T08:14:13Z | Atlas freeze-journal harness | no independent pre-landing PASS located in canon at scan time. |

`04f06c37` is **not** grouped with these in the current register because CTO `7f86fe41` expressly acknowledged the Gate-C reanchor as correct repair-forward of the drift class, and PAT independently classified the registry-only repair as the sanctioned flow.

This escalation is procedural, not a claim that the four landed changes are malicious or technically wrong. Several appear useful and are independently reviewed after the fact. The anomaly is that post-landing review does not satisfy the stated pre-landing gate, and no explicit CTO disposition yet distinguishes (a) ordered repair execution, (b) sanctioned evidence/harness authoring, or (c) a zero-tolerance violation requiring revert-forward.

Requested CTO adjudication: explicitly disposition each commit above as either preauthorized/sanctioned, retroactively ratified with recorded procedure violation, or revert-forward. If harness files under `lane-evidence/**/harness/` are intended to be outside the validation-infrastructure freeze gate, please state that boundary explicitly so the scanner can encode the canon rather than infer it.
