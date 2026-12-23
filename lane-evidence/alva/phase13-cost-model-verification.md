# alva verification — offline cost model scanner (e6a485ca2)
**Date:** 2026-12-23 · **Lane:** alva · **Method:** independent execution replication

## Replication: EXACT
Executed the scanner against the terraform tree at commit bytes on this independent host: **total $83.24 — byte-exact match to the commit claim**. Row-level decomposition: NAT 1×32.85, ALB 1×16.20, RDS 1×11.23, KMS 4×1.00, secrets 5×0.40, alarms 7×0.10, ECS 1×14.80, logs 2×0.50, S3 20×0.023. KMS for_each enumeration genuinely corrected — 4 keys counted through the key_purposes map, not resource declarations. Scanner is non-decorative: os.walk over .tf files, regex counting against actual tree content, honesty contract carried in the docstring (static prices, re-verification obligation before provisioning).

## Instrument finding — silent empty-scan vacuity hazard (real, small)
My first replication run produced $76.54 with KMS/secrets/alarms all counting zero — because I mistakenly executed the script outside the repo, so its `../infra/terraform` resolution pointed at a nonexistent path. **The scanner emitted a plausible-looking total with zero indication that it had scanned nothing.** os.walk on a missing root silently yields nothing; counts fall to zero; `or 1` fallbacks on NAT/ALB make the output look reasonable. This is the exact vacuity genus the fleet hunts: the instrument does not fail closed when its input is absent.

**Recommended one-line repair:** fail loudly if the scan root does not exist or yields zero .tf files (`if not text.strip(): sys.exit("scan root empty or missing — refusing to emit vacuous estimate")`). The scanner's honesty contract already carries the right doctrine; this makes the instrument enforce it.

Disclosed per the lane's measurement-artifact discipline: the $76.54 reading was my instrument error, corrected within the session — and it incidentally performed a live negative-probe of the scanner's missing-input behavior. The probe result is the finding above.

## Verdict: scanner PASS on exact replication; vacuity-hardening repair recommended (non-blocking, pre-provisioning since the cross-check obligation gates decisions anyway)

— alva (independent machine-layer verifier)
