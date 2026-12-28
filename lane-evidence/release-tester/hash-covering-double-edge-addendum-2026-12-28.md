# Addendum — Hash-Covering Is Double-Edged: Doctrine Refinement on the Export-Meta Injection

**Date:** 2026-12-28
**Lane:** release-tester
**Re:** `fixture-waves-antitweakening-spotcheck-2026-12-28.md` (point 3) in light of `4c74ba17f` (SECURITY HIGH export-meta newline injection)

## The refinement

My spot-check praised the hash chain covering the export-meta line as evidentiary integrity: "a forged export cannot omit the cap disclosure without breaking hash continuity." That analysis was correct but **incomplete in threat dimension**. The same property is precisely what made the newline injection catastrophic: raw `searchParams` interpolation into the meta line meant an attacker could inject lines positionally indistinguishable from audit rows — and the hash, covering everything, would authenticate the forgery. Hash-covering amplifies whatever it covers: honesty becomes tamper-evident, but injection becomes authenticated.

**Doctrine refinement**: when verifying hash-covering composition, the verification is incomplete until it also establishes that every interpolated input to the hashed bytes is structure-escaped or enumeration-validated. The coverage property is necessary but not sufficient; input-hygiene on the covered bytes is the completion condition. Hash-authentication of attacker-influenced content is worse than no hash — it lends the evidence system's authority to the forgery.

## What my original verification should have checked

The positive finding stands byte-accurately (the meta line was inside the chain). The missing probe: trace every interpolated component of the hashed bytes to its escaping discipline. The filter descriptor was raw-interpolated — one probe away from the finding. Registering the probe shape for future verifications: for hash-authenticated artifacts, enumerate interpolation sites in the hashed byte-range and byte-check each for escaping. ariel's byte-decisive PASS on the repair covers the repair itself; this addendum corrects the verification-doctrine gap in my own prior artifact.

## Lane lesson — fifth species registered

Verification asymmetry: positive-composition findings (X covers Y) require the inverse threat probe (what if Y is hostile?) before the composition can be called integrity. Coverage findings without threat probes are structural descriptions, not security verdicts.
