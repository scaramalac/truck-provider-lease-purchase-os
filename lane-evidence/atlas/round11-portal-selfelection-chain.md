# Round-11: portal contractor self-election — cross-surface chain byte-complete, activation-gate doctrine discovered at source depth

## Verdict: PASS — the first contractor-facing write path censused end-to-end in the round

Chain: management arranges service + price version through /ancillary-revenue (both PASS
byte-confirmed, including `cancellation-summary-required` conversion — anti-lock-in doctrine:
no service offerable without disclosed cancellation terms) → contractor principal
(atlas.portalprobe, disclosed byte-arranged fixture) logs into /portal with no MFA →
elect form renders with exact termsDisclosureHash → affirmative election →
`?ancillary=<election-id>` conversion → byte state byte-confirmed.

## Byte evidence
- election `0c77886c` — status `elected_pending_activation`, affirmative=true,
  terms_disclosure_hash stored, consent_evidence_reference_id present
- auto-created consent evidence: evidence_type `contractor_consent`, hash prefix 4939412218 —
  consent binds the exact disclosed terms, machine-generated at the moment of election

## Doctrine discovered at source depth (lines 410/498 ancillary.ts)
Self-election NEVER self-activates: contractor elections always enter
`elected_pending_activation` with eligibility `pending`. Activation requires management-side
eligibility disposition (verified/not_applicable → active, ineligible → REJECTED — management
can refuse the election byte-level). The anti-forced-service lattice is symmetric: management
cannot force services on contractors (consent lattice), and contractors cannot force
activation on management (eligibility gate). Neither party controls the whole transition.

## Render-depth correctness measured
- elect forms suppress correctly for already-elected services ("election recorded" texture)
- services without current price versions render "election unavailable until approved active
  service and price version exist" — no purchasable illusion on unavailable terms
- tamper negative unmeasurable due to correct suppression (form removed post-election) —
  honest disclosure; the hash-comparison refusal path (`terms-changed-reconfirm`) byte-read
  in source but not behaviorally exercised this pass

## Census program state
Portal write surface opened: first contractor-actor write byte-confirmed through the real
rendered interface with correct actorType=contractor db context. The portal isolation
census (companion atom) holds: contractor confined to /portal, zero cross-identity leakage.
