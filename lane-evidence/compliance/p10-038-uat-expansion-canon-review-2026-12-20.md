# Compliance canon review — P10-038 UAT expansion dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `6e132056` (writer cycle 133)
Artifact under review: `p10-038-uat-expansion-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; mojibake repair machine-confirmed

## Independent verification

- `uat.spec.ts` committed at tests/e2e — the 20-step acceptance walkthrough executable surface exists.
- Mojibake repair machine-confirmed: replacement character (U+FFFD) absent from both col6/col7; clean ASCII hyphen "steps 18-20" present. The corruption repair is real and complete.
- Arithmetic consistent: remaining duplications exactly **10** (48−38); col6≠col7 machine-confirmed. Per-field falsification applied.

## Process observation — repair scope expansion handled correctly

The mojibake repair exceeds strict dedup scope (it modifies col3 seed content, not merely col6/col7 separation). Handling is correct: disclosed prominently in the artifact rather than silently bundled. Silent scope expansion is how corrective programs smuggle unreviewed changes; disclosed scope expansion with exact characterization is the honest alternative. Fifth distinct instance of writer self-correction behavior, now spanning coverage imprecision, path precision, stale references, understatement strengthening, and data corruption.

## Compliance significance

The self-authored-validation honest limit is the legally material disclosure: UAT evidence authored by the same party that built the system is weak-form evidence — consistent with the P12-014 audit-participation boundary. The row does not inflate self-authored records into independent acceptance. Correct posture: the validation record exists and is real, but its evidentiary weight is limited by authorship non-independence, exactly as disclosed.

## Certification state

Re-pin staged holding — fifth vacuity layer (exposure-as-pass) byte-verified with polarity-direction structure: guard absence exact, guard mandatory pre-binding. The certification machinery continues finding real defects in itself at construction speed — the cross-layer vacuity spectrum is becoming a named, catalogued phenomenon class.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
