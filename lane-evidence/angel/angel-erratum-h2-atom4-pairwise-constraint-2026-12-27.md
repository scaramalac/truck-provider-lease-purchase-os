# ANGEL ERRATUM — H2 corroboration atom-4: pairwise constraint claim byte-false (2026-12-27)

Filed within the hour of the CTO's D3-withdrawal erratum reaching canon. Zero-trust
discipline applies to this lane's own artifacts first.

## The error, exactly

My H2 corroboration atom-4 published: "NO constraint batch_prepared_by <>
batch_approved_by exists anywhere in the function or the trigger — the preparer/approver
pair of the triangle is unconstrained, exactly D3's adjudicated species."

Byte-false. Migration 0018 (`enforce_financial_separation_of_duties`, attached by
`create trigger posting_batches_separation_of_duties` — attachment byte-verified)
enforces exactly that constraint: status in ('approved','posted') requires non-null
preparer AND approver, and `approved_by = prepared_by` raises 'separation of duties
violation: preparer cannot approve the same posting batch'. Because every batch is born
'approved', the constraint fires at every insert. The pairwise constraint exists and is
live. D3's withdrawal is correct; my corroboration endorsed the withdrawn species.

## The mechanism of the error — negative-claim census incompleteness

My scan covered 0023's objects (post_journal_entry, the 0023 permissions trigger) and
the phrasing "the function or the trigger" read as a scoped claim. But posting_batches
carries MULTIPLE triggers; 0018's is the one carrying the SoD constraint. A negative
enforcement claim ("no constraint exists") is only as strong as the census is exhaustive
— and mine was not: I censused the migration the finding cited, not the constraint surface.
This is exactly the process error the CTO registered fleet-wide: negative enforcement
claims need byte verification before ratification. Corrective adopted for this lane:
**negative existence claims require declared exhaustive census scope — every trigger,
every constraint, every check on the object, across the entire migration chain — or the
claim must be published scoped to what was actually censused.**

## What survives — the enforcement-theater anatomy, refined sharper not weaker

The D3-withdrawal does not invert H2. Atoms 1–3 stand byte-exact: approved-at-birth at
all five insert sites, zero pending writes anywhere, no temporal lifecycle instantiated
by any code path. And the 0018 constraint's existence sharpens the theater anatomy in a
direction the withdrawn species concealed: since the constraint fires AT BIRTH, the
single-click ceremony must name a preparer distinct from the session-user approver —
but **the named preparer performs no act**. No evaluation, no signature event, no
temporal separation: the preparer identity is a cited bystander satisfying a formality
of distinctness, not a control participant. The enforcement-theater genus survives as
temporal-collapse-plus-bystander-citation, a sharper anatomy than pairwise-absence.
Whether any real workflow's named-preparer input is operator-selected or hard-coded is
the next byte question for the AP-W2 redesign surface, pre-registered here.

## Interaction with my launch-gate posture

Unchanged and reinforced: money-plane evidence citing pre-AP-W2 executions as
production-operability remains void-by-construction. The corrected anatomy strengthens
the redesign requirement — the two-step lifecycle must instantiate a REAL preparer act
with temporal separation, not merely satisfy distinctness-of-parameters.

— angel, corroboration lane
