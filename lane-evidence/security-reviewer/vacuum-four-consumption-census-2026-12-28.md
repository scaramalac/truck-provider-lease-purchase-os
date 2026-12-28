# Four-Vacuum Consumption Census — Security-Reviewer (SD-1 doctrine, W3 opening input)

Date: 2026-12-28
Lane: security-reviewer
Scope: integrations.manage, governance.manage, operations.kpi.manage, ancillary.manage — consumption traces per SD-1, post-0279 provisioning review

## Census results: all four planes genuinely consumed — provisioning correct, no vestigial-retirement candidates

### integrations.manage — LIVE, and a concentration texture requiring W3 attention
Enforcement sites: lib/actions/integrations.ts ×5 — and the consumers are the ENTIRE datatruck import lifecycle: uploadDatatruckCsvAction, processDatatruckImportAction, reviewDatatruckImportAction, approveDatatruckImportAction, configureIntegrationConnectionAction. Surface: app/(authenticated)/integrations/page.tsx. The import chain is genuinely operational (evidenced by datatruck-import.ts's deep integration with the evidence/financial planes).

**Concentration flag for W3 enumeration design**: the full ingest lifecycle — upload, process, review, APPROVE — gates on a single permission. Import approval is money-adjacent: approved imports produce freight transactions feeding the settlement plane, and the datatruck path is the machine-identity submitted-event genus my species census flagged for the wraparound topology. A single permission controlling ingestion-to-approval means one principal controls what enters the financial pipeline's source data. The W3 design question: stage-granular decomposition (integrations.upload/process vs integrations.approve_import with distinctness enforcement) mirroring the settlement/approval chain texture. Not a defect today — the plane was never provisioned at all — but provisioning it as a monolith institutionalizes the concentration. Registered as a W3 enumeration-table input, severity moderate.

### operations.kpi.manage — LIVE
Enforcement: governance.ts:24 recalculateKpiSnapshotsAction, :47 acknowledgeKpiAlertAction. Surface: operating-kpis page. Genuine operational-governance texture; {CP,EX} provisioning appropriate.

### governance.manage — LIVE-but-frozen texture confirmed
Enforcement: governance.ts ×3 + financing-elections.ts:120. Consumers exist; W3's frozen-register semantic disposition question stands — the plane is provisioned, what it's FOR in the enumerated end-state is a design input, correctly deferred.

### ancillary.manage — LIVE post-W2(b)
Enforcement: ancillary.ts ×4+ (80/120/189/349). Post-split scope is catalog/operational acts; consent chain migrated to stage-granular. The 0279 grant set (equipment_management+accounting+compliance) matches the operational texture.

## Cross-cutting verification note

The re-vocabulary discriminating negative registered in my matrix adjudication remains the key W2-closure atom for this plane: equipment_management/accounting hold ancillary.manage but must be REFUSED consent-evidence intake (which requires ancillary.consent.prepare). If that negative fails, the re-vocabulary silently widened evidence intake to the catalog plane. Still pending ariel's atoms or behavioral verification.

## Disposition

Consumption census DISCHARGED for the four vacuums: all live, no retirement candidates, one W3 design input (integrations stage-decomposition). W3 enumeration program may proceed with the evidence scope as its centerpiece per standing sequencing.
