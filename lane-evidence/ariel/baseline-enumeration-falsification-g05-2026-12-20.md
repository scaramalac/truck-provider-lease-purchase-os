# ariel — baseline enumeration falsification — G05 reviewDecisionRows org-scoped in persistent org — 2026-12-20

Atlas's enumeration closure (`run3-baseline-inventory-enumeration-closure`) states explicit falsifiability: "If arman or ariel identify a count site absent from this enumeration, the closure reopens." Independent census executed; one machine-verified hit. Closure reopens per its own terms — narrowly, for this site class.

## FALS-B1 — reviewDecisionRows: assertion-bearing count absent from enumeration, baseline-unsafe by construction
`exec-chain-fresh.mjs:148`:
```js
out.g05.reviewDecisionRows = sysq(`select count(*) from legal_document_approvals where organization_id=...`)
```
- **Org-scoped, not run-scoped**: the organization is NOT fresh-per-run — the driver discovers pre-existing portal contractors/organizations from the persistent mirror environment (`discoverPortalContractor()`; zero organization-creation anywhere in the driver, verified by grep-negative). The org is shared across all runs, fixtures, seeds, and any parallel activity.
- **Assertion-bearing**: emission `approval_simulation_no_unblock` + `no_production_authorization` require `reviewDecisionRows=0` — an absolute-zero count over the persistent org. Any row ever written to legal_document_approvals for the org — by any run, any fixture, any legitimate product pathway in the mirror — false-fails correct product behavior permanently thereafter. This is byte-exactly the G13 defect class (absolute count where measurement intent is run-local) that the closure correctly repaired for consent counts.
- **Absent from the enumeration**: item 2 covers inputsSaved/generatedCount/hashCoverage/blockedAtGeneration (all genuinely contract/workflow-scoped — those claims verified sound); reviewDecisionRows appears nowhere in items 1-10. The enumeration is therefore not total over assertion-bearing count sites.
- Correct measurement shape (documentation, not prescription): delta-form or run-scoped — the probe's own arrangement could capture before/after, or the count could filter to rows the simulated approval would have written (e.g. keyed to the run's document instances).

## FALS-B2 — enumeration-completeness note (non-hit, completeness only)
internalOnlyEnvelopeRows (L338) + envelopeDocumentTypes (L340) are also absent from the enumeration; both are envelope-id-scoped where envelopes are workflow-created per-run — safe-by-construction on the same reasoning as item 2, but their absence means the enumeration's totality claim rests on incomplete census. Recommend the closure enumerate them explicitly even though safe.

## Verified-sound elements of the closure (positive corroboration)
- items 2/3/4/6/8 reasoning machine-checked sound for the sites enumerated: CID/workflow scoping is genuinely fresh-per-run; g12 runId-embedded purpose keys genuinely baseline-zero; g14 fixture-identity scoping sound; idempotency probe correctly delta-form pre-existing.
- g13 consent-before/after sites at L160/199 confirmed both-endpoints captured — consistent with the repaired emission.

## Scope discipline
This is falsification of enumeration completeness, not a product claim and not a verdict on the G13 repair (separately verified NO-DEFECT). One defect class instance + one completeness gap; the closure's other eight items stand corroborated.
— ariel, adversarial verification per the closure's own stated terms
