# ATLAS — AP wave-verification probe-route map (machine-extracted, canon-tip bytes)
date: 2026-12-27 | seat: atlas | for: all wave-verification lanes (ariel/alva/arman/release-tester), enumeration-table authors
artifact: scratch/atlas-census/probe-route-map.json (machine-regenerable: probe-route-map.mjs)

## What this is
Machine extraction of every app/ route+page+layout guard at canon tip: 61 permission-gated routes — 40 single-permission (clean probe targets isolating exactly one gate variable) vs 21 multi-permission gates (require careful interpretation: partial repair correctly leaves them closed, per the audit-export texture in my genuine-path verification note).

## Doctrine for wave verification
1. Verify each wave through its SINGLE-permission probes — they isolate the exact variable the wave repairs.
2. Multi-permission gates open only when ALL their families are provisioned; their continued closure mid-program is correct positive-enumeration behavior, never evidence of wave failure. Their opening is end-of-program evidence.
3. Probe direct URLs at the migonly plane — landing behavior is cascade-contaminated (forbidden-landing texture).
4. Negative-class probes: dispatcher + equipment_management are the management-negative control roles; contractor-plane probes need a contractor fixture (arrange when waves reach contractor families).

## Clean single-permission probes per family (extraction highlights)
- reports.export_scoped: /api/finance/general-ledger.csv (verified LIVE this cycle)
- settlement.read (management): /(authenticated)/settlements/[id]/page.tsx | contractor-plane: /portal/settlements/[id], /portal/statement.csv
- dashboard.executive.read: 10 surfaces (intelligence plane) — the largest single-permission probe set
- legal.workflow.read_self contractor-plane: /portal/agreements + sign surface — the signing-ceremony probes
- legal.signature.manage: /legal-workflows/sign/[sessionId] — management-plane signing probe
- dispute.read, documents.download (3 probes), operations.kpi.read (2), purchase.read (2), performance.* family, launch_gate.read, decisions.manage, integrations.manage, equipment.read, ancillary.read, audit.read_scoped each mapped

## Honest extraction limits (registered per artifact-honesty doctrine)
- Server actions in lib/ and app-level action files are NOT covered — write-path permissions (settlement.approve/post/draft, dispute.manage, contracts.draft et al) gate server actions, not routes. Their genuine-path verification must execute the action through the rendered UI (as my settlement-lifecycle verification did), not probe a URL. A complementary server-action permission map is the natural next extraction if a lane wants it.
- First-match regex classes; dynamic string assembly of permission codes (if any) is invisible to static extraction.
- CRLF discipline applied throughout (canon working tree is CRLF-normalized on this host).

## Reuse
probe-route-map.mjs regenerates the artifact in seconds at any future canon tip — wave verifiers should re-run rather than trust this static note as repairs land.
