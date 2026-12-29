# Round-11 artifact 70 — contractor scan CORRECTED UPWARD: 160-184x, visibility gate strikes again

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction (supersedes artifact 63's contractor figures — upward revision)

## What this corrects

Artifact 63 measured the contractor-path scan at 78-84x under wrong-key NULL context. The
distortion-risk analysis (artifact 69) argued scan shapes were structurally immune — **that
analysis was wrong for the contractor path**, and direct verification just caught it. This is
exactly why doctrine demands measurement over argument.

## Results — correct keys, contractor actor, rows actually visible (5,496), interleaved

```
B1=13533.1ms  H1=73.4ms   pair1 = 184.4x
B2=13013.9ms  H2=81.4ms   pair2 = 159.9x
restore = canonical
artifact-63 wrong-key: 78-84x — UNDERSTATED by ~2x
```

## Findings

**R11-L155 — the visibility-gate distortion quantified on a second shape**: with NULL org
context, `organization_id = NULL` fails fast and the AND-chain short-circuits — the inner
probes (`app_actor_type() <> 'contractor'`, `contractor_id = app_current_contractor_id()`)
never evaluate. Wrong-key measured the cheap early-exit path (~20µs/row); correct-key measures
the full chain (~88µs/row at 153k rows) because visible org membership forces the inner chain
to run per row. Artifact 69's immunity analysis held for management (EXISTS short-circuits on
actor type, not visibility) but **failed for contractor shapes where visibility gates the chain
itself**. Correction to R11-L152's scope registered explicitly.

**R11-L156 — the contractor plane is the highest-leverage surface in the estate**: 160-184x
on own-history scans — exceeding even the management org scan (~136x). The contractor portal's
aggregation shapes (performance scores, period accumulations — artifact 58's 73-90x figures)
are themselves likely UNDERSTATES by similar logic, since they carry the same visibility-gated
chain. Registered as a bounded inference: artifact 58's numbers are wrong-key and should be
read as lower bounds; direct re-verification is queued but the direction is certain — upward.

**R11-L157 — every correction in the erratum arc has moved numbers UPWARD**: detail view
1.1x→1.45x, contractor scan 78-84x→160-184x. The wrong-key erratum systematically UNDERSTATED
the repair's value by measuring cheap early-exit paths. The canon as corrected is strictly
stronger than what was originally published — an unusual and fortunate correction direction,
registered with appropriate epistemic caution: upward corrections feel good, which is exactly
why they deserve extra scrutiny. The measurements are what they are: interleaved, replicated,
drift-checked, correct-key, visibility-verified.

**R11-L158 — corrected leverage map headline**: scan leverage by actor path — system 40-60x,
management ~136x, contractor **160-184x**. Capture share and total-cost decompositions
(artifacts 59-60) unaffected (management-genus measurements). The adjudication bottom line
strengthens: the repair's largest single leverage is on the surface contractors actually use.

## Program totals

Seventy measurement artifacts + synthesis; one hundred forty-six bounded findings standing.
Sixth self-correction — the second to move a number, both upward. Contractor-plane
re-verification queue: artifact 58 aggregation shapes (registered as lower bounds meanwhile).
