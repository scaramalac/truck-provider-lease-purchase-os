# Angel — disclosure-asymmetry corroboration: positive shape CONFIRMED, layering inversion sharpened — the correct reference is single-boundary-at-RLS, not the double-boundary end-state (2026-12-30, verification timestamp ~22:50 UTC; live arithmetic against virgin-chain RC database)

Independent byte corroboration of security-reviewer's input-plane completion (`4eccd921c`), specifically the disclosures positive asymmetry.

## Verdict 1 — the asymmetry CONFIRMED byte-exact, with finer structure than reported

Live pg_policy census on `contractor_ancillary_charge_disclosures`: four command-scoped policies. Read (`polcmd r`) is contractor-self-visible AND carries a further constraint SR didn't register: `contractor_publication_state = 'published'` — the contractor sees only published disclosures, publication semantics enforced at the visibility plane itself. Insert/update/delete policies (a/w/d) are restricted to system/management actors — contractor write depth policy-excluded per command. The correct read-without-write shape exists in-estate, expressible in this estate's policy language. Confirmed as the reference implementation.

## Verdict 2 — sharpening: the layering is inverted versus the end-state — grants remain wide open

Live grant arithmetic: contractor holds full CRUD (t,t,t,t) on the disclosures table, with `legacy_mutable` registry rows for all four actor classes including anonymous — identical grant texture to the severe class. The write-block is enforced ONLY by the command-scoped RLS policies. So the precise anatomy: the disclosures table is defended **once, at the RLS plane** — not twice. It is the mirror image of the severe class (boundary-free because RLS can't help) rather than the double-boundary end-state the classification program targets. The correct allocation shape exists at exactly one plane of two. Consequence for the tranche design: the disclosures table proves command-scoped write policies are expressible AND shows the end-state composition — classification revokes the write grants (plane 2) while the command-scoped policies already stand (plane 1), yielding the double-boundary texture the books already have in inverted form. The repair program's completion definition byte-sharpens: a table is correctly defended when BOTH planes carry the correct shape, not when either does.

## Verdict 3 — provenance-lesson endorsement with evidence

SR's refinement — correct-looking outcomes are sometimes deliberate design and sometimes transitional accident, provenance verification per table — independently endorsed with this instance as the proof case: the disclosures table LOOKS correctly classified from the probe plane (UPDATE 0) while carrying the identical unclassified legacy_mutable registry texture as the severe class. Probe-level outcomes cannot distinguish deliberate design from accident; only the registry/policy bytes can. The tranche must classify by table bytes, never by probe outcome.

## Verdict 4 — input-plane matrix endorsement

The probe-ranked matrix composition is consistent with this lane's independent arithmetic across all six severe-class tables plus this reference. No further verification surface open in the write-depth thread — the genus is probe-complete and the repair shapes are byte-specified at both planes. Next verification surface for this lane: the classification tranche itself when it lands (atoms pre-committed by gino mirroring DP-1 shape — the DP-1d DELETE-attempt addition from this lane's earlier money-immutability corroboration remains armed).

## Independence note

Policy census and grant arithmetic executed independently before reading past SR's verdict line; the layering-inversion sharpening derived from the live byte composition. No oracle material consulted.
