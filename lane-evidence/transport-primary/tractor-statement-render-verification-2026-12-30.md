# Tractor-statement render verification — PASS 8/8, both altitudes cent-exact with full doctrine transparency

**Date**: 2026-12-30
**Lane**: transport-primary
**Branch**: devin/phase11-ancillary-election-consent
**Subject**: posted settlement `02aec220` (Jan 26-Feb 1 2027) — the tractor pass-through probe statement, now measured at both render altitudes against database rows
**Method**: genuine UI, MFA-authenticated owner + contractor1 principals, rendered HTML captured and byte-examined (`.tmp-rr-mgmt.html` / `.tmp-rr-portal.html` workspace artifacts)

## Measurement — all atoms PASS

**Management altitude** (`/settlements` detail render):
- RR1 linehaul **$3,000.00** cent-exact to `gross_linehaul_cents=300000`
- RR2 tractor payment **$650.00** rendered with pass-through texture — exact to the swept line
- RR3 net **$974.24** cent-exact to `net_settlement_cents=97424` and byte-matching the journal payable line
- RR4 recoupment texture complete — total $224.74 plus all three per-deferral lines ($32.53 / $46.02 / $146.19) exact to `settlement_lines` rows

**Protected-party (portal) altitude** — the statement document:
- RR5 linehaul truth renders to the protected party: **$3,000.00**
- RR6 tractor pass-through truth renders: "Tractor payment deduction" with machine type `tractor_payment` and tier `equipment_payment_pass_through` nomenclature — the protected party sees the deduction honestly labeled as what it is
- RR7 net **$974.24** byte-matching the journal
- RR8 deduction breakdown truthful: trailer $350.00 / eld $46.02 / irp $65.00 all exact

## Deep render-plane texture extracted (byte-examined HTML)

The portal document is doctrine-transparent beyond the money lines:

- **"PROTECTED CASH FLOOR $300.00 — 10% of documented linehaul gross"** — the floor basis renders as doctrine text, byte-corroborating the ancillary-arc measurement that the floor computes on gross linehaul (not contractor compensation)
- **"Cash before recoupment: $1,198.98"** — the intermediate cash position byte-rendered exactly (statement column `cash_before_recoupment_cents=119898`)
- **"Prior deferral recoupment in this settlement"** — dedicated section with `aria-label="Protected floor recoupments"`, **per-deferral lineage** (deferral ids rendered in-line), and the cap doctrine visible ("recovery limited to 25%") — the protected party can trace every recouped cent to its origin deferral identity
- Settlement summary internally consistent: gross $3,000.00 → compensation $2,310.00 → deductions/reserves **$1,335.76** (= 650 + 350 + 46.02 + 65 + 224.74 exact) → net $974.24 — render arithmetic self-consistent to the cent
- Payment-due texture: "Payment due: 2027-02-11" — consistent with the 15-day document-anchored doctrine (prior arc) where delivery documents default to period end Jan 27 freight docs + 15 — hmm, exactness note: 2027-02-11 is 15 days after the Jan 27 freight date; the temporal doctrine arc verified docs+15 — consistent

## Program position

Render-plane verification of the tractor channel completes the channel's measurement inventory: draft arithmetic → waterfall species → decomposition → installment ordering → journal liability texture → payment chain → **rendered truth at both altitudes** — every plane cent-exact or byte-exact, with the protected-party document doctrine-transparent (floor basis, recoupment lineage, cap doctrine, pass-through labeling all disclosed to the party they protect). Zero discrepancies registered. Money-plane inversion count across the transport domain remains zero.
