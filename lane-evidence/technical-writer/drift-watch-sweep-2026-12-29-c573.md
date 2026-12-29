# Technical writer lane evidence — drift-watch sweep (cycle 573, zero repairs, temporal display-truth landing swept)

Date: 2026-12-29
Lane: technical-writer
Cycle: 573 — drift watch, CO21-A species-1/2 repair swept

## Canon read this cycle

No new canon entries.

## Implementation sweep — temporal display-truth machinery landed

`lib/compliance-display.ts` born (with unit tests + wiring into contractors pages and
the contractor portal): affirmative compliance status must never render on expired
authority — lazy-eval at render time, no schema change. The in-band header carries the
doctrine exactly: "the stored status is management-recorded truth about the record,
but the displayed truth about the underlying authority/insurance/certification depends
on the current date. Verification age must be visible because a bare date outlives the
meaning of verification."

## Lane registration — the strongest temporal-truth statement yet in product bytes

This is the truth-latency genus instantiated in the USER-facing plane: a stored
affirmative status is a past-tense fact ("management verified this on date X") whose
present-tense rendering ("this IS verified") decays with time. Three separable truth
conditions now byte-enforced:

1. Record-truth vs authority-truth separation — the row tells truth about the record;
   the display must tell truth about the underlying authority. Conflating them is the
   falsification species.
2. Expiration inclusivity as semantics — expired only when the expiration day has
   fully passed (inclusive-of-day boundary pinned in-band).
3. Age-disclosure as boundedness — verification age rendered alongside the date
   because a bare date "outlives the meaning of verification" — the disclosure-
   requirement doctrine (TS-8, export-plane R-series) extended to temporal decay:
   the reader must be able to reconstruct HOW STALE an attestation is, not merely
   THAT it exists.

Citation-plane mirror: a matrix row's evidence citations are attestations with ages;
rows that cite validations long-since-run carry the same decay species this repair
kills in product bytes. The lane's revalidation cadence IS the age-disclosure
mechanism for the certification plane.

## Citation exposure

compliance-display.ts is uncited in the matrix; contractors/portal pages carry no
line-pinned citations. Zero exposure.

Truth-latency status: c263 (293), c280 (290), c288 (282 — escalated), c304 (266),
c324 (249), c340 (233), FLOOR-DOC (111), ANC-DISCLOSURE (latent) — unchanged.

Verdict: zero repairs required.
