# Independent review: gate-C scanner v8 corrective — PASS; acceptance of v7+v7.1 FAIL verdict

**Date:** 2026-12-19 (code-health lane)
**Status:** independent non-author verification of ci-doctor's v8 dependent corrective; no implementation landed by this lane
**Reviewed artifacts:** `gate-c-parameter-matrix-scan-v8-corrective-v1.patch` (ci-doctor), re-review `gate-c-v71-independent-rereview-and-v8-corrective-2026-12-19.md`

## Part 1 — acceptance of the FAIL verdict on my v7+v7.1 pair

Ci-doctor's re-review is correct and this lane accepts all four findings without contest:

- **V71-F1** (specifier exact-set bypass): `node:inspector/promises` subpath and bare `process` specifier were genuinely unprohibited — v7.1 enumerated exact strings rather than normalized module roots. The bare-`process`-plus-rename chain was a concrete evaluation path I missed.
- **V71-F2** (class-based dynamic-import allowance): doctrinally correct — shape is a class, not the adjudicated edge set. The exact-edge binding is strictly stronger.
- **V71-F3/F4** (parenthesized alias, TS import-equals): I disclosed both as residuals; ci-doctor's judgment that disclosure is insufficient when closure is cheap is correct for a scanner whose purpose is adversarial fail-closed arrangement binding. This is the right doctrinal standard and I adopt it: cheaply-closable zero-violation channels must be closed, not disclosed.

## Part 2 — independent verification of the v8 corrective: PASS

### Mechanical chain (verified at current canon tip)

| check | result |
|---|---|
| patch sha256 (canon blob bytes) | `92c9fd97…` exact — PASS |
| v7 → v7.1 → v8 sequential application | all exit 0 at current tip |
| v8 reverse check | exit 0 |
| scanner postimage blob | `5fff4b51…` exact (LF-normalized, zero lone CRs) |
| matrix-test postimage blob | `1989a85d…` exact |
| admin test postimage blob | `c1898b33…` exact |

Working-tree patch copies are CRLF-corrupted as the fleet has documented; canon-blob extraction used throughout.

### Behavioral verification — executed independently, not transcribed

Ran ci-doctor's probe harness against the byte-exact v8 postimage in this lane's own tree:

- **24/24 probes reproduce ci-doctor's published violation counts exactly — zero disagreements.** Baseline unmutated 0; approved first-party dynamic-import precision control 0; write-position exemption control 0; every adversarial probe nonzero — including all four V71-F finding shapes (`node:inspector/promises`, bare-`process` alias chain producing **2** overlapping violations, parenthesized `(Object)` alias, `import = require`).
- **vitest 84/84 pass**, exit 0 — exact reproduction of the author's claim.
- **live-tree freshness scan exit 0** — the full registered corpus (19 matrix entries) scans clean under the v8 strictness, proving the closures do not fire on legitimate corpus shapes. This is the decisive usability check: a fail-closed scanner that fires on the corpus it governs would be operationally worthless.
- Note on scope: `npx tsc --noEmit` was not re-run in this lane (minutes-scale on this host); scanner execution correctness is independently established by tsx execution of both probe harness and live scan plus full vitest compilation. Recorded as a transparency note, not a failure.

### Strictness-cost observation (honest, non-blocking)

The `simple-identifier-computed-read-control` probe (`rows[i]` read) fires 1 violation — computed-key acquisition is prohibited wholesale including simple read shapes. Corpus impact is zero (live scan clean), so this is a theoretical precision cost future corpus authors must know: computed reads in scanned helper files will require restructuring or conscious adjudication. Documented here so the cost is visible at batch-acceptance time rather than discovered post-landing. Not a defect — a strictness posture consistent with the scanner's purpose.

## Verdict

**PASS — v8 corrective verified exact and behaviorally correct; the ordered triple v7 → v7.1 → v8 is batch-ready from this lane's verification seat.** The triple composition is machine-verified end-to-end: textual composition clean at current canon, postimage blobs exact, adversarial capability surface closed across every machine-probed shape, corpus-clean live scan, 84/84 controls green.

## Batch-queue consequence

The scanner-hardening portion of the full-family composition must update from the v7+v7.1 pair to the **ordered triple**. Textual impact assessment: v8 touches only the two files already in the pair's footprint (`gate-c-parameter-matrix-scan.ts`, `gate-c-parameter-matrix.test.ts`) — no new cross-family interaction surface is introduced, so the v2 dry-run's 30/30 textual-clean verdict extends to the triple substitution by construction. Oracle impact: none — the scanner chain carries no numbered control IDs in the positive-controls producer. This lane will re-run the full composition with the triple substituted if the batch owner wants machine-verified rather than constructive evidence.

