# ARIEL — Waiver-Soundness Machinery Census: Component 6 Machine-Enforced (2026-12-30)

**Mission**: six-trigger dry-run preparation — component 6 (waiver soundness) instrument exercise
**Method**: byte census of the IV-WAIVERS validation machinery (verification timestamp 2026-12-30, canon 284/0288, lib/integrated-validation-gate.ts:601-700)

## The finding — soundness is machine-enforced, not merely lane-verifiable

The integrated-validation gate byte-implements the waiver-soundness doctrine as fail-closed certification machinery. Every enforcement atom byte-verified:

| Soundness dimension | Machine enforcement (byte-cited) |
|---|---|
| Traceability to decision artifact | `decisionArtifactRef` REQUIRED — path + 64-hex sha256; validator **independently recomputes the artifact hash** (`input.artifactHashProbe`) and fails on mismatch or unreadability (:664-678). A waiver without hash-bound decision provenance is a certification failure by construction |
| Scope exactness | waivers must name exact probe IDs; unknown-probe references fail; zero-probe waivers fail |
| Temporal validity | expiry must be RFC3339 and future-at-validation-time; **expired waivers fail closed** — no grandfathering texture |
| Owner/applicability | machine-checkable non-empty fields required |
| Production-inference prohibition | `productionInferenceForbidden: true` mandatory — a waiver that could be read as production authorization fails |
| Accounting integrity | **waivers lawful only for FAILED probes** — waiving a passing probe fails as "waiver accounting drift" (:680-690); the inflation texture (waive-a-pass to pad reconciliation) is machine-dead |
| Reconciliation completeness | pass+fail+waived must exactly equal required probe inventory — unreconciled rows fail certification |

## Component 6 verdict upgrade

My dry-run registered waiver soundness as READY-ARMED — lane-verifiable at binding via trace-instrument. That undersold the plane: **the soundness requirement is certification-machine-enforced** — the same upgrade texture as provisioning freshness (migration-currency witness) and migration truth (runner governance validation). Three of six trigger components now rest on machinery that enforces itself, with lanes as corroboration rather than sole measurement.

## Honest residual — what machine enforcement does NOT cover

The machine verifies hash-bound artifact REFERENCE existence and integrity — it cannot verify the referenced artifact is a genuine CTO adjudication in content, applicable to the waived probe in scope, or non-circular in authority. Semantic soundness remains lane/adjudicator territory: at binding, the waiver census must read each decision artifact and confirm (a) it IS a canon CTO adjudication, (b) its scope covers the waived probe, (c) no self-adjudication circularity. The machine kills structural waiver fraud; semantic waiver fraud remains the human-plane verification surface. Also registered: the machinery enforces at pack-validation time — a waiver declared but never submitted through the gate is outside its reach (absence-texture, correct by construction since undeclared waivers can't bind anything).

## Genus registration — certification-enforced trigger components, third instance

The pattern generalizes: trigger components the mission frames as lane-verification surfaces keep turning out to be machinery-enforced at certification altitude (witness, runner governance, now IV-WAIVERS). The fleet's verification architecture embeds trigger requirements INTO the certification machinery rather than relying on post-hoc lane audit. Lane role converges to: corroborate machinery behavior (behavioral verification), census semantic residuals machines can't check, and measure the gaps where machinery doesn't yet reach. Registered as the estate's verification-architecture shape — and it is the correct shape: machinery enforcement is continuous and exhausting-free; lane verification is episodic and attentive.

Cert ~160h. Component board: 4/6 machinery-anchored or instrument-proven; gaps unchanged (evaluator fork, helper alignment).
