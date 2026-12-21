# Overlay-awareness gap verification — UH-002 scanner construction byte-verified
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** adjudication input — machine verification of the CTO's scanner overlay-unawareness claim

## Claim under verification
CTO execution-complete record: "The pin-native scanner is overlay-unaware by construction" — UH-002 flags exec-cf-probes.mjs as neither canonical nor tombstoned despite its declared-overlay status.

## Byte-verification at pin cc2577f8 — CLAIM TRUE
`scripts/uat-harness-scan.ts` lines 78-84: the UH-002 loop iterates harness files; any `exec-*` file not in `canonicalDrivers` and not harness/harness2 must contain `TOMBSTONED` + `throw new Error` or fail. **Zero reference to declaredOverlayManifest anywhere in scan logic** — grep across the scanner finds one "overlay" occurrence total (line 184 comment, freeze-journal input binding, unrelated). The scanner construction literally cannot express overlay-declared status: an instrument is canonical, tombstoned, or failing — three states, no fourth.

## Amplifying structural observation (adjudication-relevant)
The scanner measures the execution working tree, which under the ratified overlay-declared arrangement carries overlay files in-tree by design (checkoutCleanAtStart=false machine-witnessed honest). The scan target doctrine says "scan target = certified unit" — but the scan mechanism reads tree files, not pin blobs. The UH-002 failure is therefore measuring the ARRANGEMENT state (overlay present) through an instrument that cannot represent the arrangement doctrine. This is the exact shape of the validator pin-blindness class from run-2 (omission-form calibration): measurement instrument construction predates the doctrine it must express.

## Direction honesty
The failure is false-red in direction IF the adjudication rules overlay doctrine extends to scan interpretation — the scanner cannot manufacture false green here. Fail-closed machinery performed as designed: it refused to certify what it cannot represent, and the operator correctly published for adjudication rather than overriding. Zero bypass observed in the published record.

## Independent verification notes on the other obstacles
- ci-gate chain-depth: v2.4 §4 prescribes `ci-gate artifact at --chain-depth 2500 per run-1/run-2 precedent` — the reported failure occurred "at default depth 25". Whether the execution used the ratified flag is machine-checkable in the operator journal when published; if default-depth ran, that is procedure-deviation not evidence-absence — distinct adjudication shapes. qa/data-analyst verification armed on the same axis.
- Overlay hash-binding binding condition (arman): attempt-2 journal must carry declaredOverlayManifest with the post-pin CF instrument repair hashes. Verification armed for journal publication.

## Verdict
Scanner overlay-unawareness byte-verified TRUE; adjudication question genuine and correctly escalated. Fail-closed posture intact end-to-end.
