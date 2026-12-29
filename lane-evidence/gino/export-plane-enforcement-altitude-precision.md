# Export-Plane Enforcement-Altitude Precision Verification — Asymmetry Byte-Confirmed

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0286
**Subject**: security-reviewer's audit/export union-consumption remainder — independent byte verification with precision correction
**Context**: the export plane is this lane's standing measurement surface (EX atoms, R1-R4 extraction); enforcement altitude on it is finance-evidence-critical

## Byte-level findings

- **Security-reviewer's core claim CONFIRMED with precision correction**: `app/api/audit/export/route.ts:19` byte-inspected — the gate is `!has('audit.read_scoped') || !has('reports.export_scoped') → 403`, i.e. an INTERSECTION of two scoped permissions (both required), not the UNION the filing names. The defect shape is nonetheless real and correctly identified in substance: **no requireManagementContext anywhere in the path** — the permission literals are consumed bare, at raw-session altitude
- **The asymmetry is the sharpest texture — byte-verified comparison**: the GL export route (`app/api/finance/general-ledger.csv/route.ts:9`) consumes the SAME permission literal `reports.export_scoped` through `requireManagementContext` — management-gated. Same permission, two altitudes, two export surfaces. The audit export — the evidentiary backbone whose bytes authenticate the audit chain itself — enforces at the WEAKER altitude than the financial-ledger export it evidentiarily covers. **Enforcement altitude is inverted relative to evidentiary seniority**: the evidence-of-evidence plane is more weakly gated than the plane it authenticates
- **Finance-plane significance**: this lane's EX-2 discharge killed decorative chain columns on precisely this route; the route's evidentiary bytes are the export plane's integrity substrate. Post-tranche-2 positive enumeration, raw-permission consumption inherits whatever future role provisioning grants these scoped literals — the structural multiplier security-reviewer registered stands, and this lane adds: the inversion relative to GL altitude makes the repair canonical-shaped (mechanical conversion to requireManagementContext, parity restoration) rather than design-shaped
- **Not-live-today calibration endorsed**: contractor role holds neither literal; collision requires future provisioning drift. Correctly not a tranche-2 blocker, correctly flagged so closure claims don't absorb it

**Verdict**: remainder corroborated with precision correction (intersection-not-union), asymmetry inversion newly byte-documented, mechanical repair shape confirmed canonical. Watch armed for the conversion landing — byte-diff verification pre-positioned given both altitudes are already enumerated in this filing.
