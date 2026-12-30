# Ancillary Election Consent Chain Verification — negative leg 4/4 + nine-principal lattice execution-proof + positive chain money-surface truth

**Date:** 2026-12-30 — **Lane:** transport-primary — **Branch:** devin/phase11-ancillary-election-consent
**Altitude honesty:** measured against `next dev` server (production-build type-check breakage registered in reserve artifact — cross-lane infra texture). All money-plane measurements are DB/machine-proof/render bytes unaffected by dev-vs-prod minification. Verify DB `lease_purchase_os_tp_verify`, isolated lane chain.
**Arrangement honesty:** the six additional lattice principals (`synthetic.comp1-5`, `synthetic.auditor1`) are fixture-arranged synthetic users with roles/passwords/MFA seeded directly (same species as the estate's own seed users) — arrangement only, never measurement. Every measured transition executed through genuine UI with per-principal MFA login.

## Mission context

The integration branch's namesake machinery. Two questions measured: (1) does the enforcement plane refuse ancillary charges absent an active election — with legible narration; (2) is the positive chain — consent evidence → independent verification lattice → active election → charge → settlement sweep → protected-party render — actually reachable through genuine UI, and does the money surface tell cent-exact truth at the end of it.

## Negative leg — 4/4 PASS (measured first, before positive arrangement)

| # | Atom | Result |
|---|------|--------|
| N1 | Charge creation against `elected_pending_activation` election refused at DB enforcement plane: "ancillary charges require an active service election before charge creation or advancement" (`db/migrations/0190_reconciled_reliance_charge_activation.sql:376` species) | PASS |
| N2 | Enforcement flash minted server-side and renders byte-exact on `/ancillary-revenue` — keyed control language transported through the server-verified channel | PASS |
| N3 | Nothing written on refusal — zero charge rows, zero ledger links | PASS |
| N4 | No crash channel — refusal returns controlled redirect, not 500 | PASS |

Negative-leg caveat registered: harness initially false-failed N2 because dev-compile POST latency (10-50s) exceeds naive wait windows — corrected with proper navigation waits; product behavior stable across 3/3 reproductions.

## The nine-principal lattice — execution-proven through genuine UI

Static anatomy byte-cited before arrangement: custodial consent evidence (any evidence carrying document or external reference) requires `current independent verification` before election reliance (`db/migrations/0177_election_activation_revalidation.sql:90`). The verification chain is prepared→reviewed→approved→verified, each event requiring an actor distinct from every prior chain actor and from the evidence submitter (`validate_approval_event` independence chain, exact-lineage enforced). The verified event must cite an external reconciliation artifact that itself carries a complete independent prepared→reviewed→approved chain whose actors are disjoint from the consent chain and both submitters (`db/migrations/0202_held_charge_resolution_chain.sql:19`, `:536`). Minimum distinct principals: **9** — a count the product itself names in `lib/actions/ancillary.ts:405` ("the nine-principal consent lattice").

Execution measurement — every event through genuine UI with distinct MFA-authenticated principals:

| Stage | Actor (role) | Event | Result |
|---|---|---|---|
| L0 | owner (company_owner) | custodial consent evidence E `e870ae15` registered, external-reference lane, effective 2026-11-01, bound to exact terms hash | PASS |
| L1 | owner | reconciliation document artifact uploaded, clean-scanned (`0ebb43b5`) | PASS |
| L2 | comp3 (compliance) | reconciliation artifact R `300e56ef` registered citing exact consent subject | PASS |
| L3-5 | comp4/comp5/accounting (compliance/compliance/financial_controller) | R chain prepared→reviewed→approved — 3 distinct actors, exact lineage | PASS |
| L6-9 | comp1/comp2/controller/auditor1 (compliance/compliance/financial_controller/independent_auditor) | E chain prepared→reviewed→approved→**verified** — 4 distinct actors, verified event cites R | PASS |
| census | — | **9/9 distinct principals** across both chains + both submitters — the lattice genuinely requires the full independent-actor depth it advertises | PASS |

Enforcement textures measured incidentally: (a) HTML5 `required` on the decision-reason input silently blocks submission even for `prepared` events the backend would accept without one — client-side validation only, occurrence-honest (browser-highlighted), registered as texture not finding; (b) every chain event redirect-carries its outcome id (`?consentVerification=<id>`) — refusal Legibility doctrine satisfied at this plane.

## Portal-lane exemption texture — doctrine-coherent, byte-verified

The verification requirement applies only when evidence carries document or external reference (`0177:90` conditional). Portal-plane click-consent evidence carries neither — the affirmative election act IS the consent, minted with evidence hash = exact terms hash at click time (`lib/actions/ancillary.ts` elect action, `evidenceHash: termsHash`). Cross-service reuse is structurally impossible: `subject_content_hash` binds evidence to exact disclosed terms, `effective_start` must match exactly, request-key lineage enforced, and consent evidence cannot be reused across distinct election requests (`validate_ancillary_election_consent`, full trigger byte-read). The exemption is coherent — no lattice bypass exists through the portal lane.

Inverse texture verified incidentally: portal elections land `elected_pending_activation` and no application-plane activation path exists for them (status transition trigger admits pending→active for management/system actors at `db/migrations/0187_activation_controlled_authority.sql:19`, but no server action performs the transition). The orphaned portal election `1b57a2f7` was cancelled through the genuine cancellation path (F0) — cancellation executes with refund recording, election history preserved.

## Positive chain — election activation through the verified lattice: DECISIVE PASS

| # | Atom | Result |
|---|------|--------|
| F1 | Election recorded with verified consent + verified eligibility + evidence documents lands **status=active** (`a5b25642`), eligibility_verified_at set — the positive chain is genuinely reachable | PASS |
| F2 | Charge creation against the active election succeeds — exact inverse of the negative-leg refusal (`8698c84f`/`71e7f57e`, pending_authorization) | PASS |
| F3 | Charge authorization succeeds (status=authorized) | PASS |

Blocking texture measured en route: the one-active-service partial unique index (`db/migrations/0053:89`, covering `elected_pending_activation`+`active`) refused the first activation attempt with keyed `duplicate-service-or-included-service-election` — service-level uniqueness is enforcement-real even across distinct consent lineages. Cancellation of the orphaned pending election freed the slot exactly as the partial-index doctrine intends.

## Settlement sweep — money-surface truth: DECISIVE PASS

Charge `71e7f57e` ($45.00, service date 2026-12-23, invoice INVS-swpmy9y5d3k) swept into draft `183b4180` (Dec 22-28, arranged over the correction-freed period — estate texture: corrected periods genuinely reusable):

| # | Atom | Result |
|---|------|--------|
| S4 | Settlement line `ancillary_service_charge` **−4500 cent-exact**, description carrying service name + invoice lineage | PASS |
| S5 | Ledger link created: link_type=settlement_line, **cycle_number 1**, link_source=settlement_draft — first-sweep linkage exact | PASS |
| S6 | Waterfall machine proof carries the ancillary row byte-exact: `waterfallTier: ancillary_optional_services`, `floorTreatment: deferrable_carrier_controlled`, original 4500 / collected 4500 / deferred 0 / skipped 0 — ancillary charges are deferrable species at their own tier, exactly as `lib/settlements.ts:219` declares | PASS |

Bonus estate texture: the same draft swept the correction arc's re-opened deferral balances as `protected_floor_recoupment` lines (6500+6500+4602+3247) — the multi-cycle estate remains arithmetically coherent across independent measurement arcs sharing one contractor.

## Render plane — both altitudes cent-exact: PASS

Lifecycle execution note: draft approval (controller) and ledger posting (accounting) both execute through the R-4 step-up ceremony — fresh TOTP at action time, monotonic step consumption, policy window. The full lifecycle ran genuine-UI end to end.

| # | Atom | Result |
|---|------|--------|
| R1 | Approval executes through step-up (controller ≠ owner-preparer, SoD intact) | PASS |
| R2 | Posting executes through step-up (accounting ≠ approver) — status posted | PASS |
| R3 | Journal balanced 154000=154000 across 4 lines | PASS |
| R4 | Ancillary posts to dedicated **"Ancillary service collections clearing"** account — 4500 cent-exact, memo carrying the pass-through exclusion doctrine ("government/premium pass-through excluded from profit"). Net payable 82549 ↔ compensation 154000 − deductions 71451 exact (eld 4602 + irp 6500 + trailer 35000 + ancillary 4500 + recoupments 20849) | PASS |
| R5 | Management render carries the ancillary line cent-exact with machine-proof visibility | PASS |
| R6 | **Portal render decisive**: the protected party sees the ancillary line byte-exact — "Verification pilot service my9up5it — invoice INVS-swpmy9y5d3k", line type, and tier `ancillary_optional_services` — plus net **$825.49** matching the journal net 82549 exactly | PASS |

Linkage texture honestly registered: the `ancillary_charge_ledger_links` row carries `settlement_line_id` + cycle 1 but `journal_entry_id` stays null post-posting — linkage is settlement-line-scoped; the journal connection is indirect through the statement. No truth inversion (the journal itself is cent-exact and the line linkage is exact), registered as texture for completeness.

## Findings register impact

No new money-plane inversion. The consent lattice is not cosmetic: it genuinely gates (negative leg), genuinely requires its full advertised depth (9/9 census execution-proven), and genuinely reaches the money surface with cent-exact truth (S4-S6). This stands in contrast to the negative-election cosmetic-governance finding — the two planes are different species of governance surface.

One disclosure-plane observation registered for CTO awareness (not a violation): the nine-principal depth means a single-principal organization can NEVER activate an ancillary election — the lattice is unreachable without eight additional independent actors with correctly partitioned roles. Whether this is doctrine-intended (it is — the depth is the point, per the arsén CRITICAL lineage cited at `lib/actions/ancillary.ts:404-407`) is ratified by the comment canon; registered here only as measured operational reality.

## Reproduction

Harnesses: `.tmp-tp-lattice.ts` (arrangement evidence), `.tmp-tp-lattice-resume.ts` (chain execution), `.tmp-tp-lattice-final.ts` (activation+charge), `.tmp-tp-lattice-sweep.ts` (sweep), `.tmp-tp-lattice-render.ts` (render). Principal fixture arrangement: `.tmp-tp-setup-lattice.ts` (disclosed above). Estate atoms: E=`e870ae15-d2aa-47d3-82de-44dcce148759`, R=`300e56ef-d987-4623-adbf-a8a5f55c1f3e`, election `a5b25642-c805-482c-9521-dff3916183c5` (active), charge `71e7f57e-7d24-46fb-97ad-c8c66a9e7be1` (authorized), draft `183b4180-370f-44c2-9365-470fb9541357`.
