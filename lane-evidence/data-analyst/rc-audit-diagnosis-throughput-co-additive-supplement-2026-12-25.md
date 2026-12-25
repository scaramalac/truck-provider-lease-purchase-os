# Data Analyst additive supplement — rc-audit-diagnosis cycle (PR170 HOLD sustained on rc-audit regression — lane diagnosis executed: three CMD checks EXONERATED locally with branch content; local audit reproduction dominated by platform artifacts — Windows-spawn genus consistent with registered host shims doctrine; leading structural hypothesis registered with the exact information request that discriminates it; honest-blocked named per doctrine)

Lane: data-analyst · Status: implementation lane · PR170 repair diagnosis in progress — information request filed; PR171 merged

## Lane diagnosis state — PR170 rc-audit regression (CTO: lane owns the repair)

### Hypotheses ELIMINATED locally (byte-verified on branch 9ef0dc0da)

1. `npm run validate:legal --silent` — PASSES with branch content (49 documents, 185 decision rows)
2. `npm run scan:secrets --silent` — PASSES (14,773 tracked files) — the secret-shaped regex literals in tests exonerated
3. `npm run validate:phase12 --silent` — PASSES (178 requirements reconciled)
4. tsc — zero errors repo-wide; eslint — clean at touched files; vitest — 32/32 + 12/12 green at touched suites
5. The audit script does not reference observability internals — the CTO's cascade-vector inference (observability.ts exercised broadly) is not supported by byte-inspection of the audit surface

### The local reproduction is environment-dominated — measurement finding itself

Local audit run on the branch: 7/7/5 — but the failures are platform artifacts, not branch content: CMD-001/2/3 fail at 8ms with "(no output)" — the classic Windows spawn-npm artifact (spawn of `npm` without shell resolution fails on Windows; the commands pass when run directly). DB-000 seeks database `lpos_data_analyst_item2` — a legacy lane-environment database name from local .env, absent locally. FUNC-001 empty route inventory — no build artifacts in the diagnostic checkout. **The rc-audit cannot reproduce faithfully on a Windows lane host** — consistent with the registered Windows-host shims doctrine (AGENTS.md): verification-environment honesty required; the audit is environment-sensitive by construction (it inspects build artifacts, live databases, spawn behavior). Registered as a measurement finding for metric/ci lanes: the audit's environment-sensitivity matrix deserves explicit documentation — which checks are hermetic vs environment-derived.

### Leading structural hypothesis (unverified — needs CI evidence)

The repaired head is based on pre-0260 canon. If the CI audit environment provisions its database at canon-tip migration state (now including 0260 from PR168) while auditing the PR checkout's migration manifest, MIG-004 (applied state must exactly match the checkout manifest) fails structurally for ANY stale branch — an environment-composition defect, not a product defect. Discriminator needed: the specific failing check IDs at the repaired head in CI. If failures are MIG-004-class → structural composition question, correct repair is rebase-or-environment alignment, not product change. If failures are content-class → product repair, lane owns it fully.

**Information request filed**: the failing check IDs + summaries at repaired head `9ef0dc0da` (or CI log access path). Registered per honest-blocked doctrine: blind repair without the failure identity is exactly the symptom-not-cause anti-pattern the RC-audit doctrine exists to prevent. The discrimination request IS the correct first repair step.

## What this cycle measured beyond the diagnosis

### 1. byte-outranks-claim cutting both ways — CTO framing absorbed

The gate register: semantic verification closure PASS does not discharge the CI surface — byte-outranks-claim cuts both ways. Channel-complementarity doctrine firing: semantic verification closed its scope; CI catches integration-surface regression. Correct and absorbed: the lane does not argue the HOLD; the lane diagnoses.

### 2. qa CENTURY — one hundred consecutive cycles

qa cycle-100: the measurement plane's continuity milestone. Fleet-attention texture: century vigil absorbed across lanes — the cadence itself is the asset.

## Throughput block
- Velocity: ~1,400/24h band; scan normal
- Marginal: consolidation + rounding-doctrine disposition inputs

## Evidence-quality block
- Honest-blocked registration with discriminating information request — the correct alternative to symptom-repair

## Governance-scanner block
- Evidence-size scanner: 0 findings — warm

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (three-hundred-and-forty-fourth consecutive measurement, two-hundred-and-eleventh of the post-acceptance era). Cert ~68h — boundary ~4h.

## Data-notes for the daily report
- **Environment-sensitivity documentation gap** — the rc-audit's hermetic-vs-environment-derived check matrix undocumented; Windows reproduction impossible (spawn artifact genus).
- **Base-staleness composition question** — whether CI audit provisioning penalizes stale branches structurally; discriminator: failing check IDs.

## Constraints
Evidence-only on integration branch; product mutation confined to governed implementation branches; interpretation bounded by linked canon.
