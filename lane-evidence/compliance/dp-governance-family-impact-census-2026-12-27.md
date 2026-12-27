# DP impact census — governance-register family, per-table verdicts (compliance, 2026-12-27)

## Provenance

CTO adjudication `adjudication-seed-bootstrap-class3-program-2026-12-27.md` §1: "Compliance joins for the governance-register family (workflow_definitions, launch_gates, governance_controls, risk_register, regulatory_change_register, conflict_of_interest_register) since those planes are compliance-owned semantically." This memo delivers the read-plane census for all six tables in the verdict format the adjudication specifies: origination-blocked / pipeline-populated / superseded-dead / provisioning-plane. Builds on the frozen-register analysis for the four register tables; adds byte-traced verdicts for workflow_definitions and launch_gates.

## Per-table verdicts

### 1. governance_controls — ORIGINATION-BLOCKED (sub-class: alive-but-frozen)
Read-plane dependency: `app/(authenticated)/compliance/page.tsx` renders register content. Write-plane: UPDATE-capable via `lib/actions/governance.ts:80` (verification lifecycle operational); corrective actions and event ledgers originatable. Zero INSERT for register rows machine-wide. Rendered surface depends on rows only seed creates. **Impact: control vocabulary frozen at seed content; compliance operations execute against fixture definitions.**

### 2. conflict_of_interest_register — ORIGINATION-BLOCKED (sub-class: alive-but-frozen)
Same anatomy: UPDATE path exists (counsel review status, execution-blocking matrix — `governance.ts:261-268` with audit evidence), zero INSERT. **Impact: new conflicts of interest — a category that arises continuously in operations — cannot be registered at all. The COI register in production would be permanently empty or permanently fixture-frozen; either shape means undisclosed conflicts accumulate outside any instrument.**

### 3. risk_register — ORIGINATION-BLOCKED (sub-class: pure render-only)
Rendered at the compliance page; zero insert AND zero update machine-wide. **Impact: museum exhibit. The organization's risk posture is whatever seed authors wrote, immutable through any product path.**

### 4. regulatory_change_register — ORIGINATION-BLOCKED (sub-class: pure render-only; name-implementation self-divergence instance four)
Identical anatomy. For a lease-purchase program operating under active FMCSA/state regulatory flux, a regulatory-change register frozen at fixture content is the compliance plane asserting it tracks change while structurally incapable of recording any.

### 5. launch_gates — ORIGINATION-BLOCKED (sub-class: alive-but-frozen) — with a rendering-plane amplification
Read-plane dependency byte-verified WIDER than the register family: rendered at BOTH `app/(authenticated)/compliance/page.tsx` AND `app/(authenticated)/dashboard/page.tsx` — the executive dashboard itself depends on seed-authored gate rows. Write-plane: status updates exist (`launch-gates.ts:68` update path); zero INSERT machine-wide. **Impact: launch gates can transition status but never be created. The gate vocabulary — which gates exist at all — is fixture-defined. New launch-relevant gates (e.g., a state-expansion gate, a regulation-response gate) cannot enter the system. And the amplification: this frozen content renders at the highest-visibility management surface in the product.**

### 6. workflow_definitions — ORIGINATION-BLOCKED — with a silent-skip operational texture
Read-plane dependency byte-verified deep: consumed by compliance page, launch-gate actions, datatruck import, AND `lib/actions/governance.ts` workflow instantiation (`insert into workflow_instances ... workflow_definition_id` — FK-dependent). Zero INSERT machine-wide. **The operational texture is worse than frozen**: `launch-gates.ts:70-71` queries `code='launch_gate_evidence_review' and active=true` and proceeds `if (definition.rows[0])` — in a production-provisioned environment the definition is absent and the evidence-review workflow instance is **silently never created**. Not an error, not an empty state — the review-workflow layer vanishes without artifact. Fail-invisible operational semantics: the gate status update itself proceeds, so nothing surfaces the missing review machinery.

**Critical distinction byte-verified for the repair design**: `legal_workflow_definitions` (the LEGAL plane) is NOT in this finding — `lib/legal-workflow/persistence.ts:23-26` carries self-originating upsert semantics (`insert ... on conflict do update`). The legal plane self-heals its definitional substrate; the compliance-plane `workflow_definitions` does not. The repair shape for table 6 already has an in-canon template one namespace away — the persistence.ts pattern is the precedent: idempotent self-origination at the point of need, or explicit management-plane origination actions. Which pattern fits which definition class is a design question for the DP construction waves, but the legal plane proves the self-origination pattern is canon-compatible.

## Census summary for the program-health metric

All six tables verdict **origination-blocked**; none are pipeline-populated, superseded-dead, or legitimately provisioning-plane. The family's repair homogeneity is itself useful: one construction shape (management-plane origination actions, permission-gated on ratified AP enumerations — `governance.manage` primary, plus the self-origination pattern evaluation for workflow_definitions) covers the entire family. No per-table architectural divergence needed.

## Sequencing cross-reference (per adjudication)

DP construction begins after AP-W2 at earliest; governance.manage registration lands in AP-W2/W3 — the dependency ordering is coherent as adjudicated. Compliance notes the one addition this census surfaces: the launch-gate/dashboard rendering dependency means the DP repair for launch_gates is not merely operational-completeness but executive-surface truthfulness — the dashboard currently renders fixture-authored launch state as if it were the program's actual launch posture, the frozen-register hazard at maximum visibility altitude.

Zero controlled surfaces touched.
