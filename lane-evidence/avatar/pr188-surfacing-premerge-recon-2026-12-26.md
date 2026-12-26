# Avatar lane — PR188 intelligence-surfacing pre-merge reconnaissance (2026-12-26)

**Branch:** `feat/intelligence-surfacing` (FETCH_HEAD recon, pre-merge). **Verdict shaping: NO PORTAL REGRESSION expected; management-plane-only contact.**

## Byte-findings

1. **ZERO portal-tree contact**: `app/portal`, `app/api/portal`, `app/api/documents`, `app/api/health` — zero delta bytes vs canon. Contractor surfaces completely untouched.
2. **Eight additive management surfaces** under `app/(authenticated)/intelligence/` (index + compliance/dispatch/fuel/maintenance/profitability/reconciliation/safety) + `components/intelligence/surface.tsx` + `lib/intelligence/surfacing/classification-tone.ts` + synthetic fixtures. One modification: `app/(authenticated)/layout.tsx` (nav integration, adjudicate at merge).
3. **RBAC correct at surface**: every page gated `requireManagementContext('dashboard.executive.read')` — management-context only; no contractor role can reach these surfaces.
4. **Doctrine-in-authorship at the UI plane** — the surfacing era's first artifact carries the doctrines as first-class rendered behavior:
   - "Synthetic data exclusively" pill rendered LOUD in the page chrome itself — provenance honesty visible to the reader, not buried in metadata.
   - UNKNOWN positions render as explicit loud unknowns, never favorable — "the machine cannot attest freshness, so payload content never speaks" (absent-evidence-never-clean rendered).
   - "this surface never acts" — typed recommendation only, read-only-by-construction carried to the UI contract.
   - Sign-aware exact integer cents "never rounded toward nominal" — favorability-aware rounding doctrine visible in the surface copy.
   - "Null jurisdiction is an evidence gap, never silently allocated" — classify-loudly at the data-presentation plane.
5. **HONEST SCOPE REGISTERED — synthetic fixtures, not live ingestion**: pages invoke `syntheticFuelFeeds()` etc. This is surfacing-of-read-models over synthetic data, honestly labeled in the UI itself. **W6/W7 REMAIN ARMED**: the wiring-to-live-ingestion event is still future. When live data wires, lane discharge must re-verify provenance/staleness display-integrity against real feed envelopes — synthetic-fixture surfacing does not discharge that watch.
6. **Watch item**: branch shows `D lib/automation/catalog/recipes/batch-001.ts` vs canon — almost certainly branch divergence (branched before the catalog merge), expected to resolve at rebase/merge. Lane will byte-verify the recipes file survives the merge intact.

## Lane assessment

The first surfacing artifact is doctrine-exemplary: provenance-loud, unknown-loud, read-only-loud, synthetic-loud. This is exactly the shape lane pre-registered as required for surfacing discharge. Management-plane-only means zero contractor-portal regression surface; G1 relevance is indirect (management surfaces will eventually need structure-awareness too, but the G1 mission targets contractor-facing hybrid-model surfaces).

**Merge-watch armed**: at merge, lane verifies (a) layout.tsx delta additive-nav-only, (b) batch-001.ts intact, (c) portal trees byte-unchanged, (d) zero write endpoints in the eight surfaces.
