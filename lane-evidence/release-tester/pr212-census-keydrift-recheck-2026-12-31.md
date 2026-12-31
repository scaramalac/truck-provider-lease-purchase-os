# PR212 census key-drift recheck — PASS under the new genus's census rule
Lane: release-tester. Trigger: viktor cycle-694 registration of key-drift silence genus — keys escape typed-map coverage via redirect literals; census rule: never infer coverage from typed closedness.

## Recheck method (genus-conformant)
Original PR212 verification enumerated emission keys in lib/actions/ancillary.ts. The genus invalidates file-scoped typed inference, so re-enumerated estate-wide: git grep across app/, lib/, components/ for (a) literal ancillary_error= emissions, (b) dynamic ancillary_error=${...} template emissions.

## Result: census survives byte-exact
- Literal emissions: exactly the 11 verified keys, only in lib/actions/ancillary.ts — 1:1 with the copy map, zero drift.
- Dynamic emissions: NONE estate-wide — no template-literal escape vector exists for this surface.
- No other file redirects to /portal with ancillary_error keys.

## Significance
First application of the key-drift census rule to an existing published verification — the PR212 11/11 co-extensiveness claim is genus-resilient. The 2 signing-key escapes registered in the genus are a different surface (signing, not ancillary) — wave-2B repair target, not a PR212 erratum.
