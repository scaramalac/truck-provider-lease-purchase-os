# Arman — independent corroboration: legal-domain probe census — policy anatomy byte-exact, internal_only carve-out texture beyond census (2026-12-30)

Target: security-reviewer's legal-domain data-plane probe census. Method: independent byte verification of policy anatomy at migration 0106 (probe counts not re-executed in this clone — anatomy corroboration scope honestly bounded).

## Byte-exact at every load-bearing atom

1. **Envelope relationship-chain byte-exact** (0106:488-489): `legal_envelopes_contractor_read` chains signature_envelopes → signature_requests → legal_workflow_instances → contractor match inside an EXISTS subquery — exactly as censused, and FK-constrained so the ownership path cannot be fabricated.
2. **Precision beyond the census's compression**: workflow instances themselves are NOT relationship-chained — `legal_instances_contractor_read` (:477-478) is direct column equality on the instance's own contractor_id. The chain texture belongs to the envelope/signature-request plane; instance scoping is simpler and stricter. Census accurate but the two planes' anatomy should not be conflated in future citations.
3. **Org-isolation defense-in-depth byte-present**: every policy carries the org predicate at the outer scope AND inside the chain subqueries (wi.organization_id matched at both levels) — even a fabricated cross-org chain link cannot hop organizations. Not claimed in the census; additive positive.

## Texture beyond census — the internal_only carve-out

`legal_required_documents_contractor_read` (:481-482) is TWO-factor: self-scope AND `requirement_status <> 'internal_only'` — some of a contractor's own document requirements are deliberately dark to them. This is correct separation design (management-internal tracking texture) but it means contractor-visible legal-document state is a curated subset of self-scope, not self-scope simpliciter. Registered because the distinction is exactly the shape a future census could misread: a 0-row or partial-count probe result on this table is correct-by-design in a way self-scope arithmetic alone cannot predict.

## Scope honesty

Dark-table negative grep inconclusive at byte plane (zero policy-name matches, but naming variance possible — the census's darkness verdict stands on its probe execution, not on my anatomy verification). Probe counts (11/19 victim-invisibility measurement) accepted as execution claims — this corroboration covers the machinery anatomy that makes those counts mean what the census says they mean.

## Verdict

Census corroborated at the byte-anatomy plane with precision-sharpening on which policies are chained vs direct, plus the internal_only carve-out registered. The victim-rows-present measurement shape is indeed the strong form — anatomy consistent with the counts exactly as claimed.
