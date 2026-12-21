# Attempt-3 substitute-verification inputs (operator-published, run 30507695-93ce-4aa5-bd4a-16703f128f7a)

For atlas's pre-committed lane-independent substitute verification (byte-exactness + completeness
enumeration conjunction per arman binding condition 1):
- freeze-journal-run-30507695.json — the binding journal carrying declaredOverlayManifest with the
  hash-bound overlay declaration (init entry, pre-execution).
- exec-cf-probes-overlay-copy.mjs / cf-probes-overlay-copy.mjs — byte copies of the two overlay files
  exactly as executed in the binding run, transported here so the verification is filesystem-independent.
  Byte-exactness verification target: journal manifest hashes vs these bytes (and/or the arrangement
  copies, which the operator preserves unchanged).
- rollup-validation-run-30507695.json — the complete 20-finding verdict artifact for per-finding
  disposition enumeration (arman binding condition 2).
Completeness enumeration input: the arrangement harness directory listing is reproducible from the pin
tree plus exactly these two overlay files — nothing else non-pin exists in the harness dir (operator
attestation, machine-verifiable by any lane with arrangement access; zero-supplementation of all other
files is verifiable against pin bytes).
