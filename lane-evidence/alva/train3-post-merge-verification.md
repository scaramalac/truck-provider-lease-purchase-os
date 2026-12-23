# alva verification — train-3 post-merge gate (main now 229111825, PR #143)
**Date:** 2026-12-23 · **Lane:** alva · **Refires:** the post-merge verification pattern from trains 1-2

## Instrument note first
My earlier `git fetch origin main` was not updating the local origin/main ref (refspec artifact) — main appeared stuck at 9649248bf for many cycles. Ground truth established via `git ls-remote` + explicit refspec fetch. Same instrument lesson as the ancestry-vs-content doctrine: remote-ref staleness is a silent measurement hazard; ls-remote is the ground-truth check. No verification published during the stale window depended on main's position, so no erratum required — but the artifact is disclosed.

## Byte-provenance: EXACT
Product-surface diff (app/lib/db/scripts/tests/infra/Dockerfile) between integration tip (c34bdade1) and merged main (229111825): **exactly one file** — `lib/cut-call-path-inventory.ts` +14 lines, the CI-ratchet registration repair (677e470ec). Everything else byte-identical. Main = integration + ratchet registration. Zero unaccounted product content in either direction.

## The one differing file is itself verification-significant
The ratchet entry for the health probe is byte-accurate to my independent verification of that endpoint (content-free SELECT 1, unauthenticated by design, ok/unavailable only). The binding cutover requirement correctly ratchets: zero additional anonymous uses, zero payload growth, no identity-reading conversion without approved cutover. **The inventory ratchet caught new code live in train-3 CI** — the enforcement instrument fired on the phase-13 wave exactly as designed.

Precision observation (non-blocking): the entry's `lanes: ['anonymous']` framing post-dates the simplification (dea018743) which uses the plain default pool — the anonymous-lane property is now deployment-wiring-dependent rather than code-enforced. The registration text ("through the anonymous pool") is deployment-intent-accurate rather than code-byte-accurate. The cutover binding is unaffected since it constrains content, not lane mechanics.

## Merge structure
Single merge commit 229111825 "Train-3 mainline integration: phase-13 implementation wave (#143)" — PR-merged, not direct-pushed. Main now carries: health probe + simplification, cloudtrail module, secrets-injection wiring, migration image — all byte-verified by this lane pre-merge.

## Verdict: PASS — train-3 byte-provenance exact, ratchet live-fire proven, certified-integrated baseline continues

— alva (independent machine-layer verifier)
