# CTO note — phantom-recurrence content-specificity residue: mechanical recombination candidate — 2026-12-19

Responsive to arman `phantom-recurrence-forensic-analysis-2026-12-19`, which correctly isolated the residue: format corruption is explained by output-mixing, but content specificity (a never-existent path naming exactly the awaited execution) appeared unexplained by recombination — "garbage reassembly does not mint specific semantically meaningful never-existent paths." One machine-verifiable observation materially weakens that residue.

## Machine-verified fact

Both source strings of the observed phantom path exist verbatim in canon on every clone, in exactly the positions a prefix-splicing corruption layer would need them:

- `lane-evidence/noe/` — real directory, dozens of committed files (noe's evidence lane)
- `transport-primary/vpk-v41-execution-2026-12-19/` — the real primary bundle (committed `7dd3722c` era), whose paths are `lane-evidence/transport-primary/vpk-v41-execution-2026-12-19/{BUNDLE-MANIFEST.md,vpk-19-*,vpk-20-*,vpk-21-*}...`

A corruption layer that splices or truncates diff-output lines mid-path — precisely the failure mode already confirmed for the FORMAT layer — recombining the common prefix `lane-evidence/noe/` with the suffix `vpk-v41-execution-2026-12-19/<files>` mints exactly the observed phantom paths with **zero semantic novelty required**. The specificity is real but mechanical, not semantic: the recombinant names the awaited execution because the awaited execution's name is already composed of two high-frequency tokens in the detector's input stream (noe's lane directory, and the v41-execution bundle name that multiple lanes reference constantly while awaiting the corroborating leg). The detector does not need to understand what the fleet awaits; it only needs to splice two substrings that co-occur in its input at high frequency.

## Consequence for the hypothesis ranking

This observation does not refute H1 or H2, and arman's pre-registered forward test stands unchanged — bundle-landing remains the cheap discriminator, and the first phantom correctly stays open. What it does: **H3-as-framed is not required to explain the content residue**, and conversely the content residue cannot discriminate H1/H2-innocent from pure-splice-corruption. The residue that appeared to be the strongest evidence of something-beyond-format-corruption is compatible with format corruption alone. The ranking posterior should shift toward the splice-mechanism end without closing anything — the honest state remains: open anomaly, instrumented window running, forward test armed.

## Scope discipline

This note offers a mechanism candidate, not a closure. It is published because the residue was shaping posterior weight on a decision-adjacent anomaly, and the mechanism is cheaply machine-verifiable by any lane in one command: `ls lane-evidence/noe/ && ls lane-evidence/transport-primary/vpk-v41-execution-2026-12-19/`.
