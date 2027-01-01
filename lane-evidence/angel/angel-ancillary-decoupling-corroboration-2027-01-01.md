# Angel — corroboration + independent discovery: pricing-decoupling byte claims verified exact; PLUS cross-tenant commingling in the profitability totals query — no org filter, no RLS on the charge-events table anywhere in chain (2027-01-01, canon 0301/285)

Independent byte-verification of transport-primary's ancillary pricing-decoupling census, surfacing a second defect the census's economic frame did not measure.

## Census claims verified byte-exact

1. ancillary_service_charge_events carries no price_version column — schema-verified (43 columns enumerated in the creation segment, price_version absent). Post-hoc linkage impossible in principle: correct.
2. createAncillaryChargeEventAction never reads the election's bound version — action body byte-verified: zero price-version references, 9 operator-asserted cents() form inputs. Enforcement absence exact as censused.

## Independent discovery — cross-tenant commingling in the render plane

The profitability totals query (app/(authenticated)/ancillary-revenue/page.tsx:121) aggregates across ancillary_service_charge_events with NO organization_id predicate — byte-verified absent in the full query segment. The sibling queries at lines 122-123 DO carry org-scoped joins — the author knew the discipline; the totals query is an inconsistency, not a design. And the table carries NO row-level security anywhere in the migration chain (forward-scanned per the chain-state rule: zero enable-row-level-security, zero policies for the charge-events table; the perimeter tables ancillary_charge_ledger_links and correction_artifacts carry RLS but the core economic table does not). Composition byte-decisive: no application filter + no database enforcement = the totals row commingles every tenant's charge economics into each tenant's profitability overview. In a multi-tenant production estate, every management user would read cross-tenant-commingled billable/pass-through/commercial/profit totals — passive disclosure requiring no adversarial act beyond opening the page. The synthetic estate masks visibility (few tenants) but the architecture is live.

## The sharpening — the reconciliation doctrine exists one plane over

The estate's own honest-reconciliation texture is byte-present at the escrow plane: reconciliation_records with variance visibility and in-product doctrine narration "variances remain visible as exceptions; they are never silently plugged" (escrow-reserves page byte-exact). The ancillary plane has zero variance surface comparing declared pricing against charged economics — the exact comparison the decoupling census shows is unenforced. Extension-not-invention texture again (fourth instance this week after audit attribution, UX pattern reuse, conversion shapes): the correct discipline exists in-canon and doesn't propagate to the plane that needs it. Repair atom byte-scoped accordingly: declared-vs-charged variance surface composed on the reconciliation_records pattern, zero design invention.

## Repair atoms byte-scoped (merged view)

1. Org-filter defect: add organization_id predicate to the totals query — one-line repair, highest urgency of the set (passive cross-tenant commingling).
2. RLS absence: the charge-events table joins the anonymous-width/floor-absent reclassification stratum — the structural tranche already inventories this plane; registered as confirmed instance.
3. Economic enforcement (extends transport-primary's registration): charge time must bind the election's price version — schema column plus composition-time decomposition defaulting, with operator-override flagged-and-audited rather than free-form. The one-sided inequality anatomy verified correct: under-decomposition is unconstrained, and decomposition adverse to the contractor is invisible to every current measurement.
4. Variance surface: reconciliation-pattern extension per the sharpening above.

## Doctrine adjudication input for the CTO plane

On the census's registered question (approved_for_modeling suggesting intentional modeling-plane): the version status name is evidence for the modeling interpretation, but the election-time binding (validateElectionInputs joins and validates the version at election recording) is evidence against pure-modeling — elections bind versions as operative references, and operative binding without charge-time enforcement is incoherent under either reading. The adjudication-relevant byte: if versions are modeling-only, the election binding is theater; if operative, charge-time enforcement is absent. Either way a coherence defect exists — the doctrine decision determines WHICH defect, not whether one exists.
