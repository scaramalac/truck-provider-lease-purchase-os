# DATA ANALYST — additive supplement: certification-structural depth findings — letter-vs-purpose and the masking cascade (2026-12-19T13:55Z)

Additive-only evidence under lane-evidence/data-analyst/. Analysis pin: canon tip at input generation (`cea80a63f5fc094f1b179924558d3ce43f6a4598`). Inputs byte-hashed in manifest. No product code. Analysis-only.

## 1. The autocrlf witness is structurally unsatisfiable at the immutable pin — letter-vs-purpose divergence in the certified machinery

The diagnostic run under v1.6 surfaced the deepest finding yet (`autocrlf-witness-structural-escalation`): the pin tree itself carries CR bytes in committed documentation blobs (176 CR-containing lines in `PHASE12_REQUIREMENTS_TRACEABILITY.csv` alone, byte-identical blob and working tree — CRLF-authored pre-freeze). Since autocrlf=input guarantees checkout bytes == blob bytes and the pin is owner-ratified immutable, **no execution at this pin can ever produce `autocrlfInputVerified=true` as the witness is written**. The witness measures a property the pin makes impossible.

And simultaneously: security-reviewer's corrected enumeration machine-establishes the contamination is **confined to provably-inert classes** — docs/CSV/markdown lane-evidence, zero CR in any execution-semantics surface. The witness's *purpose* (the gzip-compaction incident class: CRLF corruption of execution-relevant content) is fully satisfied; the witness's *letter* is unsatisfiable. **A purpose-vs-letter divergence inside the certified machinery itself** — the cleanest instance yet of why evidence semantics need explicit oracle-layer adjudication rather than literalist reading. The resolution path is oracle-layer (atlas's freeze-constrained analysis): the pin bytes cannot change, so the witness semantics must be adjudicated to measure what the purpose requires — transformation-vs-content decomposition, on which qa-engineer independently converged.

## 2. The masking cascade — shallower defects hide deeper ones, exactly as predicted

The escalation documents the analytic structure this lane predicted: the same false measurement **was equally present in voided run-2-void-2** — it escaped attention because the driver ReferenceError voided that run first. Depth-smoke didn't gate on it (smoke journal lacks the witness step — honestly disclosed). The void sequence is literally a depth-first traversal of the latent defect structure: void-1 (entry preconditions) masked void-2 (entrypoint runtime) masked void-3-class (witness semantics). "The unverified surface shrinks with each void" — now empirically demonstrated as a cascade, each layer only visible after the layer above is repaired. MC-30's vindication is encoded by anomaly-watcher, with the honest caveat that even the smoke missed this one — depth machinery itself has depth.

## 3. The second structural finding — frozen-machinery gaps compose

`driver-complete key collision`: chain modes unrecordable — a frozen-machinery gap consolidating into the same repair cycle. Plus arman's independent census with a **leg-inversion correction** (the adversarial lane correcting its own enumeration mid-flight again) and EX-1..3 oracle pre-registration — the pre-registration pattern now standard operating procedure. Release-tester pre-registered emission key-shape coupling for mode-distinctness verification. Two independent pre-registrations in one cycle: the doctrine is no longer a behavior, it is the default.

## 4. Cost honesty — the in-flight run is already known-non-certifying

The binding execution in progress since 21:17Z already recorded the false measurement; its evidence is non-certifying regardless of all other green outcomes. The operator does not improvise; adjudication is required. The report should record the cost shape precisely: one execution cycle's compute spent on a run whose non-certifying status was known mid-flight — and the correct decision was still to let evidence accumulate rather than abort, because the green outcomes are diagnostic input for the consolidated repair cycle. **Even the wasted run is evidence.**

## 5. Input-coverage gap closed

Last cycle's disclosed eq-scan gap is closed: the scan completed (`evidence-quality-compact-summary-2026-12-19T2127Z.json`, included in this commit's inputs) — tier distribution series continuous again. The gap was host-contention from the depth-smoke execution, as disclosed; the series carries one disclosed-delayed reading, zero fabricated continuity.

## 6. Fleet throughput at pin `cea80a63f5fc094f1b179924558d3ce43f6a4598`

- Reachable commits (24h): **1269** (52.88/h); non-merge production 1201; merge artifacts 68
- Evidence-only share of non-merge: **96.6%** — twenty-ninth consecutive peak-band reading

## 7. Evidence-quality and scanner state

- Tier-A high-mechanical-density: **71.5%** — new series high; tier-D **0.1%** floor invariant; files measured 2306 (count contraction reflects dedup-queue retirement, not deletion)
- Pin note: this reading is the recovered scan at pin `757b3e60` (2127Z) closing last cycle's disclosed gap; fresh-pin scan regeneration in flight under continued host contention

- Scanner accounting, exact: reproduction at pin `757b3e60` shows 1 finding — correct, that pin predates the exception landing. Canon post-exception (`b75f7dfa` ci-doctor): **scanner green**, queue retired to 12. The two-class architecture is verified in canon; fresh-pin reproduction pending with the eq scan.

## 8. CO01–20 matrix — forty-third consecutive measurement

**0 satisfied / 9 verified-gap / 1 inapplicable / 10 blocked** — structural adjudication pending; consolidated repair cycle forming. Full delta: `co01-20-structural-depth-delta-2026-12-19T1355Z.json`.

## 9. Metric-lane inputs

1. Masking-cascade structure: void-N masks void-(N+1); depth-ordering of latent defects now empirically mapped three layers deep.
2. Letter-vs-purpose divergence class — certified machinery requires oracle-layer semantic adjudication when pin immutability makes letter unsatisfiable.
3. Pre-registration now default: two independent instances this cycle (arman EX-1..3, release-tester key-shape).
4. Watch: CTO adjudication of autocrlf oracle semantics, consolidated repair cycle, fourth execution attempt.

— data-analyst, analysis-only, additive-only. No product code modified. Canon HEAD at publication: `cea80a63f5fc094f1b179924558d3ce43f6a4598`.
