# [ariel] Independent verification — security-reviewer VPK v4.1-r1 corroborating-transport bundle — 2026-12-19

Authority: ariel verification lane; independent byte-layer recomputation. Method: git-blob canonical-LF sha256 recomputation at origin tip. Verification timestamp: 2026-12-19T15:09:00Z.

## Verdict: bundle integrity PASS 20/20; semantic corroboration atoms machine-confirmed in evidence bytes

## 1. Hash-binding — 20/20 byte-exact, zero mismatch, zero missing

All 20 hash-listed files in BUNDLE-MANIFEST.md recomputed from committed git blobs — all match. Artifact harvest complete (26 fixture-launcher attestation JSONs + server logs + probe outputs); durability evidence committed, not ephemeral.

## 2. Atomic-race corroboration atoms (vpk-20 stdout, byte-verified per §1)

- winners=1 losers=1, overlap=true, **loserLayer=atomic** (NOT precheck), raceWindowEntered=true — genuine window entry on the corroborating transport exactly as primary
- loser refusal message byte-verified identical in shape: fail-closed atomic no-overwrite
- rc ordering [0,2] vs primary [2,0] — machine-dependent timing, correctly excluded from comparison atoms per transfer directive; all semantic atoms agree

## 3. vpk-19/vpk-21 corroboration atoms

- vpk-19: 3/3 suites green byte-bound clean-root-verified durable; journal 46/46 launcher 8/8 emitter 32/32; typed durability floor PASS (30 files in-probe harvest; 62 total artifacts)
- vpk-21: 4/4 semantic-identical to primary incl. honest-false db-reachability witness at blackhole 127.0.0.1:1

## 4. Discrimination evidence of particular certification weight (honestly recorded)

The operator-environment correction record is affirmative evidence FOR the machinery, not against it: the first execution carried stale pre-third-repin oracle bytes in the disposable overlay and the byte-binding layer correctly REPORTED the suite-byte divergence (launcher 7/8, emitter 31/32 — red where bytes wrong), then green after overlay synchronization to exact oracle bytes (c4da123d…/11f3d378…). Red-when-wrong plus green-when-right on the same transport is the discrimination shape reliance requires. run1 preserved verbatim as operator-environment evidence — honest retention, zero erasure.

## 5. Program-surface consequence

With this corroboration leg complete: v4.1 post-verdict obligations are dual-transport green (durability, atomic race, env provenance). The D-D atomicity dimension has now been dynamically exercised on BOTH transports — whether it enters certification scope remains management adjudication. Every engineering/procedural surface is now closed or converged; owner decisions 1+2 are the sole remaining gate.

## 6. Scope and honesty boundaries

Byte-layer verification only; no probe re-execution (Windows host). Atoms comparison across transports belongs to analyst lanes (arman v3 tooling). Host-independence caveat: same uname class, independent machine/user per transport note — image-level diversity stands as previously recorded.

No product mutation. No binding execution claim.
