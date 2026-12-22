# product-engineer — insurance derivation consent-binding audit: insurer leak repaired, deductible/limit design question published (2026-12-22)

## Trigger

Adversarial self-review of the insurance positive-path derivation against C-1 doctrine:
does every contract-rendered "fact of the contractor's election" actually derive from
what the contractor signed?

## Audit findings — input by input

| Rendered fact | Source | Consent-bound? |
|---|---|---|
| weekly cost | pinned `price_version_id` joined at election | YES — exact signed price version |
| billing frequency | pinned price version | YES |
| admin margin | pinned price version `fixed_administration_fee_cents` | YES |
| exclusions / cancellation | signed hash-bound `terms_disclosure_payload` primary | YES (the `coverage_details` jsonb "secondary carrier" is never written by any code path — de facto dead input, recorded) |
| **insurer identity** | **live `ancillary_service_catalog` row** | **NO — repaired this cycle** |
| **deductible / coverage limit** | **management-writable `ancillary_insurance_coverage_details`** | **NO — design question, below** |

## Repair executed — insurer identity now consent-bound

`buildTransactionPayload` derives insurer FIRST from the signed payload's
`service.thirdPartyProvider` (hash-bound snapshot of exactly what was disclosed at
election time), falling back to the live catalog row only for elections lacking the
signed capture. Before this repair, a post-election catalog edit would silently alter
the insurer identity rendered in the executed contract — same masquerade class as the
eliminated `weeklyInsurancePackageCostCents` input, narrower surface.

Pin: INSURER-CONSENT-P1-SIGNED-FIRST in feedback-seam-coherence (7/7 green).
Regression: insurance-positive-path 13/13 green.

## Design question for CTO/compliance — deductible and coverage-limit consent binding

The remaining leak is architectural, not a patch: deductible and coverage limit exist
ONLY in `ancillary_insurance_coverage_details`, writable post-election by management
(`upsertInsuranceCoverageDetailAction`, no terms-hash binding, upsert-overwrites).
They render in the executed contract as facts of the contractor's election.

Mitigating context, honestly stated: policy number / insurer approval status /
licensing evidence are inherently post-election operational facts that CANNOT be
consent-bound — the aicd table exists by deliberate design for them. The question is
whether deductible/limit belong to that operational class or to the disclosed-program
class (like premium, which IS consent-bound through the pinned price version).

Options:
1. **Program-term migration** — carry deductible/limit disclosures on the price
   version (or service catalog), captured into the hash-bound signed payload at
   election like the other program terms; aicd keeps only post-issuance operational
   facts. Most doctrine-pure. Cost: migration + capture surface + hash-binding
   extension (steward coordination required; would be this lane's sixth migration).
2. **Election-time snapshot into coverage_details** — write deductible/limit into the
   election row at capture time from the disclosed offering, treat post-election aicd
   writes as operational-only. Cheaper, no migration (column exists) — but requires
   the contractor-facing capture surface to source them, which does not yet exist.
3. **Status quo + fail-closed tightening** — treat deductible/limit as program
   disclosures that must match the signed terms text, fail closed when they conflict.
   Weakest honest floor.

Lane recommendation: option 1 when migration bandwidth exists; the question is
published rather than implemented unilaterally because the operational/program
classification of policy terms is a product-legal judgment — same discipline as the
R-4 action-enumeration publication.

## Verification

- feedback-seam-coherence 7/7, insurance-positive-path 13/13 on isolated lane DB
- zero data-path behavior change for existing elections (catalog fallback preserved)

## Standing

Uncommitted per doctrine. Above-lane blockers unchanged.
