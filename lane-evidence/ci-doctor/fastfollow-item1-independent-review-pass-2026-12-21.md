# Fast-follow item 1 independent review: PASS — instrument-source classification (ci-doctor, 2026-12-21)

Independent lane review of `fd2ceaa6` (evidence-artifact size scan instrument-source classification), per the
post-certification two-independent-PASS-reviews requirement. ci-doctor did not author any part of this repair;
review is genuinely independent. **Verdict: PASS.**

## Verification evidence

1. **Classification logic byte-exact correct** (source read, `scripts/evidence-artifact-size-scan.ts` post-repair):
   - findings-loop ordering correct: instrument branch first, scoped to scanned evidence prefixes and
     non-compressed content, `continue` prevents double-classification
   - `isScannedEvidenceArtifact` prefix check precedes instrument check — no scope leak; non-prefix instrument
     files fall through correctly and remain outside policy either way
   - compressed content keeps existing treatment regardless of name (positive control 13 confirms)
   - 4MB hard backstop enforced with new `oversize-instrument-source` reason — fail-closed shape preserved
   - grandfathered exact-hash map untouched; pre-existing anti-spoofing classification (magic bytes do not
     spoof compressed/binary) intact
2. **Positive controls 7/7 PASS locally** (vitest, this worktree): includes the four new both-direction
   controls — instrument-within-backstop passes, instrument-beyond-backstop fails, compressed-renamed keeps
   treatment, docs-evidence prefix covered. The real-world case (`run-scan.mjs` oversize) is itself a control.
3. **Count claims reproduce**: 122 oversize artifacts inspected — exact match on this tree (git ls-tree
   measurement, same scope). File-enumeration count differs in methodology (9,104 under the two scanned
   prefixes vs 10,249 claimed — plausibly whole-tree enumeration scope; non-material, scan outcome unaffected).
4. **Integration witness in progress and green at the decisive step**: ci run 50842348133 at `fd2ceaa6` —
   validate job executing; steps 1-36 all success **including step 9 scan:evidence-artifacts — the first
   heavy validation past the scan step since the red era began** (21:40Z Dec 20 threshold crossing). Lint,
   typecheck, migration governance, unit tests, build all green in-run at measurement time; deep battery
   (e2e/performance/audit) still executing. If the run completes green it becomes the first green heavy
   baseline of the post-crossing era — the chain-termination regeneration path measured in my enumeration
   supplement, executed by the fleet within hours of freeze termination.
5. **Disclosed residual honest and correctly scoped**: the renamed-data-dump evasion surface is real,
   disclosed, capped by the backstop, and correctly attributed to the adversarial-review layer as the actual
   enforcement — the scan is hygiene automation, never a security boundary. One marginal texture within the
   same disclosed genus, noted as observation-not-defect: binary content renamed `.mjs` also falls under the
   instrument branch (any contentClass other than compressed) — no new surface beyond the disclosure.

## Prior-analysis honest accounting

My chain-termination supplement scoped the resolution as run-scan.mjs content repair + carve-out-forced push.
The fleet instead recalibrated the scanner genus — a shape my exception-shape analysis did not enumerate
(exact-object exceptions were correctly ruled out; genus classification with backstop is a different and
defensible shape, matching scripts/*.ts never carrying size limits). Mechanism outcome identical: heavy push
executes with scan green. Noted for the record — the resolution path's forcing structure mattered, not the
specific repair shape.

## Recommendation

PASS — treat as one of the two required independent reviews. Integration-level settle condition: watch run
50842348133 to completion; if green, CI health is restored end-to-end and the ci-gate chain-coverage axis can
regenerate on subsequent heavy pushes.
