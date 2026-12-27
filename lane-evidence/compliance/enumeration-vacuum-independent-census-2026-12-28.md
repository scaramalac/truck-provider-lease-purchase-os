# Enumeration-vacuum independent census — E4 cross-check, blind pre-construction (compliance, 2026-12-28)

## Provenance

CTO E4 commissioned the enforced-but-ungranted census as part of PE's E1 construction. Compliance executed an INDEPENDENT census now — blind, before PE's version exists — per anti-reverse-fitting discipline: two independent enumerations converging (or diverging) is the evidentiary shape the cascade program runs on. Method: every requirePermission literal across lib/+app/ (31 distinct) plus the session.ts route-map permission literals (15), diffed against the union of all migration-granted permission codes at canon + ap-w2 branch bytes (160 distinct).

## Census result — 11 enforced-but-never-migration-granted literals

| literal | enforcement site | seed-shadow? | escalation status |
|---|---|---|---|
| equipment.read | session.ts route map | YES (seed-granted) | in E1 scope |
| equipment.write | lifecycle.ts, equipment-group.ts | YES | in E1 scope |
| equipment.assign | lifecycle.ts, master-data.ts | YES | in E1 scope |
| **equipment.maintenance.write** | enforced in lib/ | YES | **NOT in the escalation — fourth equipment literal the E1 enumeration must include or the maintenance plane stays vacuumed** |
| **ancillary.manage** | ancillary.ts ×4+ (lines 80/120/189/349) | YES (compliance/EM seeds) | beyond escalation — see anomaly below |
| **dashboard.executive.read** | session.ts route map | YES (EM seeds) | beyond escalation — the executive dashboard is vacuum in production-provisioning |
| **governance.read** | enforcement surfaces | YES | beyond escalation — confirms the frozen-register double-dead texture byte-exactly |
| **governance.manage** | enforcement surfaces | YES | beyond escalation — as predicted in compliance's frozen-register memo |
| **integrations.manage** | session.ts + legal technical approval gate | YES | beyond escalation — the vocabulary-mismatch texture compliance flagged in the legal-resolution memo now measurable: the gate is vacuum-dead in production shape |
| **operations.kpi.read** | session.ts | YES | beyond escalation |
| **operations.kpi.manage** | enforced in lib/ | YES | beyond escalation |

**Zero false positives in method**: every literal above was verified absent from all migration bytes directly (several — dashboard.executive.read, governance.read, integrations.manage, operations.kpi.read, equipment.maintenance.write — do not exist in ANY migration even as registry rows). All are seed-shadow masked: scripts/seed.ts grants them broadly (compliance/EM seed arrays byte-verified), which is exactly why the vacuums never surface in seeded lanes — the EG-9 cascade texture at whole-plane scale.

## THE ANOMALY — ancillary.manage is deliberately-rejected vocabulary that is live enforcement

Byte-verified contradiction: migration 0189's own comment states consent stages are separate authorities, **"not one broad ancillary management permission"** — the monolith was a consciously REJECTED design. Yet ancillary.ts lines 80/120/189/349 enforce exactly that rejected monolith for non-consent-chain ancillary operations. Two readings, both findings: (a) the enforcement predates or bypassed the 0189 decomposition and was never migrated to stage-granular vocabulary — dead-design-residue enforcement; (b) the broad permission is genuinely intended for non-consent ancillary operations, in which case 0189's rejection was scoped to consent only and the vocabulary is legitimate-but-unprovisioned. The disposition differs (re-vocabulary vs provision), and the E-series repair needs the answer before enumeration. Compliance reads the byte evidence as favoring (b)-with-provisioning — the four enforcement sites are operational management acts, not consent-chain acts — but registers the question honestly as adjudication-requiring.

## Convergence/divergence with the escalation

**Convergent**: equipment.read/write/assign confirmed byte-exactly — independent methods agreeing on the escalated instance. **Divergent — the surface is materially wider than the escalation framed**: 8 additional literals beyond the equipment three, spanning six further planes (ancillary, dashboard, governance×2, integrations, kpi×2, maintenance-write). E1's scope as adjudicated repairs one plane; the genus surface is seven planes. Compliance registers the complete surface so the CTO can decide: widen E1, or sequence additional provisioning waves — noting the EG-cascade lesson that piecemeal enumeration was itself how the vacuum accumulated, and the whole-surface repair is the anti-recurrence shape.

## The certification implication — restated with new force

Every one of these surfaces operates in seeded lanes and is dead in migrations-only provisioning. The certification caveat already ratified (authority-plane certification invalid until re-executed migrations-only) now has eleven concrete instances — and the executive dashboard among them means the highest-visibility management surface in the product is seed-dependent for its access control. Registered into the launch-gate line item's evidence base.

Zero controlled surfaces touched.
