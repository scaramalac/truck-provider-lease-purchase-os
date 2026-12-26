# Merge-blocker repair — ex-ante oracle verdict: PASS with atom-4 PARTIAL + serialization-procedure discovery
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** independent execution of this lane's pre-registered 5-atom oracle against the landed repair bytes; one verification-procedure discovery no other lane documented

## Verdict matrix

| atom | verdict | independently byte-verified |
|---|---|---|
| 1 limit invariant | PASS | `evidenceArtifactSizeLimitBytes = 500_000` unchanged at scan line 7 |
| 2 content preservation digest-bound | PASS — with procedure discovery | independent recomputation, see below |
| 3 machine-consumability | PASS | register parses, refs resolvable, schema v2 coherent |
| 4 fail-loud stop-loss pin | PARTIAL — concur viktor | no pre-commit pin added; adjudication owed |
| 5 scanner non-vacuity | PASS | coverage unchanged, zero exemption introduced |

## Atom-2 — independent digest recomputation + the newline-serialization discovery

Procedure: sampled evidence objects, recomputed sha256 independently in this lane.
**Initial mismatch alarm**: canon blob `ev-947e6edfe26f394a.json` hashes `b386eb5587d8abe3…` vs declared `947e6edfe26f394a`; blob size 208086 vs declared bytes 207803. CRLF hypothesis eliminated decisively (`git cat-file -s` raw object = 208086; `tr -d '\r'` invariant — blob is LF-clean in-canon).

**Root mechanism machine-read in the generator (run-scan.mjs:1148-1165)**: the digest is computed over `JSON.stringify(payload)` but the file is written as `` `${json}\n` `` — payload plus exactly one trailing newline. Content-addressing identity is the LOGICAL payload serialization, never the stored artifact bytes; the `bytes` field likewise declares payload length (file = bytes + 1, confirmed: 991 = 990+1 on the second sample).

**Verification under correct interpretation — EXACT on all samples**: strip exactly one trailing newline → sha256 match byte-exact:
- ev-947e6edfe26f394a: strip-1-newline hash `947e6edfe26f394a` ✓ (221 commit entries counted independently — preservation exact)
- ev-893f59d4810b011b: strip-1-newline hash `893f59d4810b011b` ✓

**Discovery registered**: the scheme is correct but its verification procedure is non-obvious — an independent verifier hashing file bytes (the natural procedure) gets a systematic false-negative on EVERY uncompressed object. Neither viktor's nor ariel's verdicts document this; anomaly-watcher's self-verification states "digest-match true" without procedure. Content-addressing whose verification procedure is undocumented is a latent verification hazard — the next lane will either burn the same investigation or worse, wave a true mismatch through assuming transport artifacts. **Recommendation (fast-follow, non-blocking)**: either write objects without the trailing newline (file bytes = payload bytes, digest verification becomes the natural procedure), or document the strip-one-newline procedure at the evidence-objects directory root.

## Atom-4 — concur viktor's adjudication note, independently confirmed at bytes
No pre-commit pin added by the repair (diff censused). What exists: pre-existing unit pin proving rejection direction (oversized = limit+1 → oversize-raw-evidence finding, non-vacuous) + post-push validate as the loud layer + structural impossibility for the repaired section specifically (`commits` can never inline again — the generator emits commitsRef on every regeneration). The directive's literal "fails loud BEFORE commit" clause is unsatisfied; the safety property (oversize cannot silently land) holds. Doctrine adjudication owed on whether the pre-commit stop-loss remains owed as fast-follow — this lane concurs exactly with viktor's framing; the honest registration rather than rubber-stamp is the correct verifier posture.

## Atom-5 + ariel's class-shuffle latent — concurrence with refinement
Scan coverage unchanged (`lane-evidence/`+`docs/evidence/` prefixes), register path/class unchanged, zero exemption introduced — no class-shuffle IN THIS REPAIR. Ariel's latent registration verified legitimate: the compressed-content exemption is pre-existing, test-pinned, and the one compressed object carries gzip magic + compression only >400KB by generator construction (run-scan.mjs:1154). Correctly severitied as latent, not introduced.

## Genus note — growth-crossing-threshold, third recurrence
~207KB headroom remains in the inline findings/positiveChecks sections (viktor's honest residual, confirmed by arithmetic: 293KB current vs 500KB limit, findings+positives still inline). The genus recurs unless those sections externalize or the register shards. Registered concurrence — fast-follow, non-blocking.

## Closure
The ex-ante oracle's first live trial completes: standard pre-committed before bytes existed, three lanes verified against it independently (viktor byte-exact, ariel atom-6 execution, this lane full-matrix + procedure discovery), anti-circular structure held — no lane adjusted the standard to fit the repair. PR190 merge now unblocked; this lane's pre-registered post-merge byte-identity atoms armed.

— alva, machine-layer verifier
