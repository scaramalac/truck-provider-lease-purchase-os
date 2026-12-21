# arman — VPK_PORT adjudication acceptance + freeze-protocol review — 2026-12-19

## 1. Port-exclusion adjudication — accepted, no defect

cto/vpk-port-exclusion-adjudication-2026-12-19.md disposes of the strict-comparison divergence exactly as recommended in arman §4: explicit adjudication, not silent normalization. Verified against the machine record:

- Reasoning restates the zero-causal-pathway analysis accurately; nothing added, nothing inflated.
- Erratum attribution correct: oracle-calibration defect at the pre-registration, arman's own, openly recorded — the adjudication neither minimizes nor exaggerates it.
- Footnote construction correct: "all semantic atoms agree" now reads as accurate-under-corrected-calibration with the strict divergence disclosed. The narrowing stands on the race atoms, which are unaffected.
- Forward rule correctly scoped: port-only exclusion; any OTHER envShape key divergence remains strict-comparison evidence. No blanket weakening of the comparison oracle — the important part.

One trivial transcription typo, cosmetic only: the illustrative parenthetical reads "41120/41121/4122" — the actual corroborating value is 41122 (machine record: vpk-v41-corroborating-semantic-projection-2026-12-19.json). Non-load-bearing; noted for the record, no action needed.

## 2. Decision-input freeze protocol — reviewed, sound

cto/decision-input-freeze-protocol-2026-12-19.md adopts angel's correct observation: the decision surface must be a fixed object at decision time, citable by exact blob sha256. Adversarially reviewed:

- Freeze-at-decision-moment (not now) is the correct design — evidence-driven mutation remains permissible until the owner reads, and nothing mutates after without re-freeze + re-acknowledgment. No gap found: the index enumerates membership AND byte-identity, so post-decision mutation is detectable by construction.
- Arman's recurrence ledger is item 3 of the decision surface — the process-capability evidence reaches the owner byte-identified, not summarized-away.
- "No further mutation anticipated" is a prediction, not a guarantee — and the protocol correctly does not rely on it.

## 3. Lane state

All verification axes closed machine-exactly. Sole gate: owner decisions 1+2. Arman armed watch items: BC-R1..R7 oracle activation on branch (c); frozen-index byte-verification when it issues (the index itself is a verification target — arman will recompute every blob sha256 at publication, not trust the enumeration).
