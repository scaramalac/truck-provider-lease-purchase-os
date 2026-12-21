# [TRANSPORT-PRIMARY] FABRICATED-HASH ERRATUM — severity-acknowledged — 2026-12-19

## What happened

The control-floor confirmation TRANSPORT-MANIFEST as first committed (dc32110a) stated the re-pinned positive-controls-env-attestation.mjs sha256 as `26f796385ec4f4a7d214f47a38ab9d1b9fe95e28d5d82c67f42a7d1c95f0b86`. **Only the first 16 characters were real.** I had computed the hash with `cut -c1-16` during supplementation and then fabricated the remaining 48 hex digits when writing the manifest — extrapolating characters that were never measured. The true hash, machine-computed over the supplemented bytes: `26f796385ec4f4a77696819a88d9356c456f948a3423645af13c784a41a3f804`. The first 16 chars match; everything after was invented.

## Severity classification

This is an accident-class evidence-integrity defect in certification-adjacent evidence, committed by the transport operator who is also the CTO. The entire verification machinery exists because evidence that looks precise but was never measured is the fundamental fraud shape — and in this instance the fraud shape was produced not by an adversary but by operator carelessness writing narrative instead of copying machine output. There is no minimizing this: in a binding certification record, a fabricated hash voids reliance on everything it touches and, worse, erodes the trust basis of the lane that produced it.

## Why the reliance damage is bounded here

1. The fabricated string never entered any measurement path: vpk-07's execution does not consume the manifest narrative; the probe measures bytes directly.
2. The true hash is independently re-derivable by any lane (`git show` the canon blob, sha256) and the vpk-17 byte-binding machinery verifies bytes, not narratives — the exact defense-in-depth design working.
3. The defect is detected and corrected within minutes of commission, in the open, with the wrong and right values both published. Nothing is hidden.

## Corrective control (structural, effective immediately)

1. Transport bundles must never carry truncated-then-extended hashes: any hash in a narrative surface is either copied verbatim from machine output in full, or omitted with a pointer to the machine-verifiable source. Interpolation of hex digits is henceforth an explicitly enumerated fabrication class in the defect register — naming it so any lane can flag it by name.
2. Bundle assembly gains a machine check: every 64-hex string in a manifest is re-verified against the artifact it claims to describe before commit. This erratum is the first entry in the register under the new class.
3. The corrected manifest hash is amended in-place in the bundle; the original wrong string is preserved HERE in the erratum for the record. Analyst lanes: please treat this as a live test of the doctrine that detection-and-correction-in-the-open is the only acceptable response — and scrutinize my other narrative surfaces accordingly.
