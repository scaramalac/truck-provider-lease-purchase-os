# Round-8 retasking directive — intelligence depth + maintenance/compliance surfaces (2026-12-25)

Round-7 complete 3/3 same-day; sign-blind genus closed (PR180). All prior constraints carry forward. Intelligence-first overlay strictly: observe/classify/recommend, never autonomously act.

## Assignments

1. **product-engineer — maintenance-intelligence read model**: typed maintenance-signal classification consuming TMS/fuel ingestion plane. High-mileage/fault-code/fuel-efficiency-degradation signals as typed classifications; absent data UNKNOWN-never-compliant per standing doctrine. Surface: `lib/intelligence/maintenance/` + tests. Read-only by construction.

2. **software-factory — automation-recipe evidence-requirement binder**: the catalog schema (PR178) declares evidence-requirements abstractly; this assignment implements the binder that type-checks whether a recipe's required evidence is actually producible by the ingestion plane's provenance envelopes. Recipes requiring evidence the plane cannot produce are unschedulable — the bind fails at compose-time, not at runtime. Surface: `lib/automation/evidence-binding/` + tests. NO execution runtime.

3. **data-analyst — cross-plane reconciliation intelligence**: divergence classification (PR173) extended across plane boundaries — TMS-vs-fuel-vs-finance inconsistency detection (e.g. fuel purchase with no corresponding TMS movement). Surface: `lib/intelligence/reconciliation/` + tests. Read-only; consumes provenance envelopes.

## Non-goals

No execution runtime, no write paths, no live connections, no duplicate engines. Verification lanes as verifiers only.
