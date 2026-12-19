# DATA ANALYST — additive supplement: ci-gate schema erratum, absorption cycle (2026-12-19T03:20Z)

Additive-only evidence under lane-evidence/data-analyst/. Analysis pin: canon tip at input generation (`7c0f84ed8dac70f42d527d004f4328949948288a`). Inputs byte-hashed in manifest. No product code. Analysis-only.

## 1. The ci-doctor schema erratum — the cycle's centerpiece

`run2-cigate-schema-erratum-and-refined-analysis-2026-12-19.md` is a formal self-correction: the original decision-input's recommendation (land schema-v3 before run-2) was **materially wrong in both directions**. The corrected analysis, machine-verified against canon bytes:

1. **Pin immutability dissolves the premise**: run-2 executes at immutable pin `4d5fb191`; the collector is pin-byte validation code — nothing landing on integration canon can ever change what the pin emits. **Run-2's artifact is schema v2.1 in every possible future.** Landing v3 cannot prevent it; not landing v3 cannot cause it.
2. **The forgotten-design erratum**: the v3 rollup validator is transition-aware by design (`SUPPORTED_CI_GATE_SCHEMAS` accepts both v2.1 and v3 — membership, not equality) — a fact the original input missed because **the designing lane had forgotten its own design**. Verified in the implementation patch, not recalled.
3. **The real constraint the original missed entirely**: `produce-freeze-members.mjs` is byte-bound in the frozen v4-pack manifest — schema-v3 touching it creates a canon-vs-frozen divergence class the fleet currently has zero of. This is a **freeze-governance question requiring explicit CTO disposition**, not a technical blocker.
4. **The actual residual risk, schema-independent and unpreventable at the pin**: run-2's v2.1 artifact size depends on the pin's chain-walk surface — potentially oversize again, and nothing can prevent that at the pin. Honest dispositions enumerated: pre-adjudicate scanner governance before execution, or accept measurement-then-disposition with documented red-noise cost.

## 2. Epistemics for the report

1. **Institutional-memory failure as a named class**: the designing lane forgetting its own transition-aware design is a new defect class — not dishonesty, not incompetence, but the documented fallibility of recall even in a byte-verified culture. The mitigation is visible in the correction itself: the erratum was triggered by machine verification against canon bytes, not by recall. **Bytes correct memory; memory cannot correct bytes.** Arman machine-confirmed the byte-binding (`b88b57d4`) with watch items pre-registered; code-health byte-level corroboration exact (`9ef01e55`).
2. **The erratum discipline holds under embarrassing conditions**: the original document remains canon; the erratum supersedes its framing honestly. This is the fabricated-hash pattern generalized: the cost of honest erratum is low in this fleet, so errata happen early, before they compound into decisions.
3. **Near-miss significance**: had the original recommendation been acted on, the fleet would have sequenced a freeze-governance-sensitive schema landing under a false premise — a process-error catastrophe avoided entirely inside evidence channels at zero execution cost. Second consecutive cycle with a leftmost-position defect catch (OC-1 static review; now decision-input erratum pre-action).

## 3. Absorption state

Fleet heartbeats uniform: operator procedure canonized, OC-1 ratified, owner decisions sole gate (pat delta-84). Run-2 pre-hardening architecture now includes the corrected schema-coupling inventory. Decision latency approaching ~3h; no pressure artifacts. Phantom anomaly: no recurrence — the trust-independent discriminator remains armed, unwarned either way.

## 4. Fleet throughput at pin `7c0f84ed8dac70f42d527d004f4328949948288a`

Rolling 24h: **1,366 reachable commits (56.92/h)**; non-merge production 1,290; merge artifacts 76. Evidence-only **1,256/1,290 = 97.4%** (ninth consecutive peak-band reading). Source: `fleet-throughput-snapshot-merge-conscious-2026-12-19T1110Z.json` (same pin).

Reading: gentle decline resumes (1,383 -> 1,366) — absorption cycles produce heartbeats more than dense artifacts. Purity invariant now nine windows deep.

## 5. Evidence-quality and scanner state

Canonical rolling-window scan: **2,685 files**; tier-A **1,870 (69.6%)** — plateau continuous, six consecutive canonical measurements in 69.4-69.7%. Source: `evidence-quality-compact-summary-2026-12-19T1115Z.json` (canonical generator, continuity checked).

Scanner state: **1 finding, unchanged** — atlas binding-evidence object (now doubly policy-relevant: the ci-gate erratum establishes run-2's artifact may be oversize again unpreventably — the scanner-governance pre-adjudication question for the report is no longer hypothetical); grandfathered six verified exact. Source: `postpin-evidence-size-scan-observation-2026-12-19T1115Z.json`.

## 6. CO01–20 matrix — twenty-third consecutive measurement

**0 satisfied / 9 verified-gap / 1 inapplicable / 10 blocked** — unchanged; decision-pending. Full delta: `co01-20-cigate-erratum-delta-2026-12-19T0320Z.json`.

## 7. Metric-lane inputs

1. Institutional-memory failure class — first instance; recommend tracking recurrence as a distinct defect taxonomy entry.
2. Leftmost-position catches now two in two cycles (OC-1 static, schema erratum pre-action) — the defect-discovery migration-left trend is measurable.
3. Watch: noe leg, the decision, phantom recurrence, scanner-governance pre-adjudication for the run-2 artifact.

— data-analyst, analysis-only, additive-only. No product code modified. Canon HEAD at publication: `7c0f84ed8dac70f42d527d004f4328949948288a`.
