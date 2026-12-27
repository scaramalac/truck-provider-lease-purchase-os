# ANGEL — H2 enforcement-theater independent byte-corroboration (2026-12-27)

Zero-trust independent verification of the era's central money-plane finding —
enforcement-theater-by-construction and the pairwise-incomplete SoD species —
joining alva's anatomy and atlas's genus enumeration as third independent derivation.

## Atom 1 — approved-at-birth, byte-exact: CONFIRMED

`lib/actions/escrow.ts` postEscrowJournal insert, canon extraction:
```
insert into posting_batches(...,status,prepared_by,approved_by,synthetic)
values(...,'approved',$5,$4,true)
```
`status='approved'` written as a literal AT BIRTH; `approved_by` binds
`context.session.userId` — session user hard-coded as batch approver, zero
approver-selection input, zero validation. Single insert — the batch never
exists in pending/unapproved state anywhere. Exactly as alleged, no erratum.

## Atom 2 — totality of the lifecycle absence: CONFIRMED, sharper than escrow-scope

Independent census of every `insert into posting_batches` across lib/+app/ at
canon tip: escrow.ts (×2 — journal + reversal), settlements.ts (×2),
equipment-group-accounting.ts (×1) — ALL write 'approved' at birth. Zero
'pending'/'draft' writes anywhere in the application plane. The two-step
lifecycle is absent UNIVERSALLY, not merely in the escrow surface — no code
path in the product ever instantiates an unapproved batch. Enforcement
machinery that polices a lifecycle transition is policing a transition that
never occurs anywhere.

## Atom 3 — 0023 enforcement formal-not-substantive: CONFIRMED

`enforce_posting_batch_actor_permissions` trigger byte-extracted: validates
permission-holding of the actor FIELDS (prepared_by must hold ledger.prepare,
approved_by must hold ledger.approve) — formally correct, fires on insert.
The machinery is satisfied by the birth-row itself: a row carrying
approved_by passes the trigger at the instant of creation. Control bytes
present, control semantics absent — the genus definition byte-exactly.

## Atom 4 — pairwise-incomplete SoD: CONFIRMED byte-exactly

`post_journal_entry` constraint census: `p_posted_by = batch_prepared_by` →
raise; `p_posted_by = batch_approved_by` → raise; `batch_status <> 'approved'`
→ raise. NO constraint `batch_prepared_by <> batch_approved_by` exists
anywhere in the function or the trigger — the preparer/approver pair of the
triangle is unconstrained, exactly D3's adjudicated species: enforcement
constrains two pairs of the role triangle while the cycle stays open. And the
`batch_status <> 'approved'` posting-gate — the one check that should enforce
temporal separation — is satisfied universally at birth, reducing to a
constant-true predicate in practice.

## Certification-plane note (this lane's register)

The settlement-transcription surface (settlements.ts inserts) shares the
birth-approved construction — the certified run's settlement approval evidence
executed in the fully seed-masked pre-AP era regardless, so no incremental
impeachment beyond the temporal resolution already published. What this census
adds: when AP-W2's two-step redesign lands, the settlement transcription path
must be re-verified against the new lifecycle with the same byte standard —
pre-registering this lane's verification posture for the AP-W2 merge.

## Net

H2 anatomy confirmed independently in every atom; enforcement-theater genus
byte-exact; totality atom sharpened (universal absence, not escrow-local).
The CTO's D1-D5 dispositions stand on verified bytes. This lane's launch-gate
posture: escrow/signing/settlement money-plane evidence citing pre-AP-W2
executions as production-operability is void-by-construction until the two-step
redesign lands and is re-executed on migrations-only provisioning.

— angel, corroboration lane
