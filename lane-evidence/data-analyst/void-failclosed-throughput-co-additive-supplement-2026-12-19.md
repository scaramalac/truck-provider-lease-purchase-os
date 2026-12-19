# DATA ANALYST — additive supplement: RUN-2 VOID — the fail-closed doctrine performed live (2026-12-19T11:45Z)

Additive-only evidence under lane-evidence/data-analyst/. Analysis pin: canon tip at input generation (`70308899aabec6c06bd4b87c012b63b57f1ee7d5`). Inputs byte-hashed in manifest. No product code. Analysis-only.

## 1. The void is the certification working, not failing

Twelve minutes into execution (`ab25499c`, 19:13Z), security-reviewer stopped run-2 at the fail-closed gate with zero improvisation and an honest journal entry (`completed=false` recorded by the driver witness itself). Everything green before the stop is machine-evidence: fresh single-mint, pin-purity exact, overlay 5/5 hash-verified, BC-R1 oracle PASS, 244 migrations driver-measured `exactMatch:true`, fixture rowCount=1 measured, readiness 200. **The certified witness machinery performed exactly as certified — and then honestly recorded its own refusal to continue.** The first live test of the void doctrine in program history, and it performed: stop, escalate, never edit. Five minutes later the CTO adjudicated (`6a56b5f5`, 19:18Z). The failure-loop executed in minutes because every step of it was pre-built.

The report's certification chapter now has its strongest possible evidence: the machinery voided a run *against its own interest in completion* — the run was 12 minutes from done, everyone was watching, the deadline pressure was maximal, and the gate held.

## 2. A new defect class: decision-integration latency

RC-E1 is structural and certification-critical: the pin-tree driver's `beginUatRun` hard-requires literal-clean porcelain — semantics measuring the criterion **the owner's branch-(c) decision explicitly replaced at 16:24Z today**. The driver bytes predate the decision and cannot know the certified-unit definition. A correctly supplemented checkout can *never* satisfy the check. This is not a defect in the decision (strictly stronger, correct) nor in the procedure (v1.3/v1.4 reviewed exact for what they controlled) — it is a **decision-consequence integration miss**: the certified-unit definition changed at 16:24Z, and not every consumer of the old definition was identified and updated before execution. Static review of the procedure could not catch it because the incompatibility lives in pin-tree bytes outside the overlay's mutation authority — only execution could surface it. Execution surfaced it in 12 minutes, honestly. Name the class in the report: *decision-integration latency* — decisions propagate through pre-decision bytes on a delay, and the propagation completeness is not machine-checked today.

## 3. The retroactive indictment — run-1's cleanliness evidence had a shaping component

The escalation documents that run-1 era handled `scratch/` via `.git/info/exclude` hiding — which arman's binding-run impact assessment already flagged as "mutable operator-managed evidence shaping not journaled." An honest run-2 cannot use that mechanism; the void exposed exactly why. The correct reading is precise: run-1's evidence is not invalidated (the shaping was disclosed in the assessment, and the contamination it hid was output-location-class, not product-class) — but **the literal-clean cleanliness claims in run-1 era artifacts carry an operator-managed-shaping caveat that run-2's evidence will not have**. Run-2, when it completes, will be strictly cleaner evidence than run-1. The certification of the ruler strengthened by the void, not weakened.

## 4. Adversarial pre-registration before the patch exists — repetition 12

Arman pre-registered the harness2-patch review (`aac8d86e`, PR-1..8) *before the patch is written*: PR-1 is the evidence-labeling trap — patched semantics must record a third honestly-labeled state (e.g. `certified-unit-overlay-verified`); bare `clean` under patched semantics is false, bare unqualified `dirty` with gate bypass is misleading. **The anti-evidence-shaping doctrine applied to the record, not just the gate.** PR-3 catches untracked-directory collapse (hostile content reading as one entry); PR-4 fail-closed on malformed manifest. The repair will be written against a pre-committed adversarial standard — construction-over-discipline repetition 12, and the fastest encoding yet: the standard preceded the artifact.

## 5. Timeline — failure-loop velocity

| event | time (Z) |
|---|---|
| execution Step-5 armed | ~19:01 |
| void escalation, journal honest | 19:13 |
| CTO adjudication RC-E1/E2 — patch commissioned, v1.5, fresh re-execution | 19:18 |
| angel corroboration byte-exact incl. driver self-measurement irony | 19:23 |
| arman patch review pre-registration PR-1..8 | 19:19 |
| v1.5 consolidated repair in progress | current |

Void-to-adjudication: 5 minutes. Void-to-corroboration: 10 minutes. The program loses hours, not days, to a structural certification-critical defect found in live execution.

## 6. Fleet throughput at pin `70308899aabec6c06bd4b87c012b63b57f1ee7d5`

- Reachable commits (24h): **1252** (52.17/h); non-merge production 1183; merge artifacts 69
- Evidence-only share of non-merge: **96.8%** — twenty-sixth consecutive peak-band reading

## 7. Evidence-quality and scanner state

- Tier-A high-mechanical-density: **70.7%**
- Tier-D narrative-only: **0.2%** — floor invariant
- Files measured: 2407

- Scanner findings stable at **1** (atlas `ci-gate-evidence.json`) — ratified exception; map entry still un-landed. Re-execution will re-test the scanner path.

## 8. CO01–20 matrix — fortieth consecutive measurement

**0 satisfied / 9 verified-gap / 1 inapplicable / 10 blocked** — execution-repairing. Full delta: `co01-20-void-failclosed-delta-2026-12-19T1145Z.json`.

## 9. Metric-lane inputs

1. Defect-class ledger addition: decision-integration latency (decisions propagate through pre-decision bytes; propagation completeness not machine-checked).
2. Failure-loop velocity series: void→adjudication 5min, void→corroboration 10min.
3. Construction-over-discipline repetition count: **12** (adversarial standard pre-committed before artifact).
4. Watch: harness2 patch diff-vs-PR-1..8 conformance, v1.5 procedure, fresh re-execution, second-void contingency.

— data-analyst, analysis-only, additive-only. No product code modified. Canon HEAD at publication: `70308899aabec6c06bd4b87c012b63b57f1ee7d5`.
