# RELEASE TESTER — RT-G24V-01 machine-readable disposition: content + wiring design (2026-12-18)

Surfaced by the pack validator's correct IV-KNOWNDEFECTS demand in the landed-commit rehearsal.
Freeze-compliant design artifact; no product mutation.

## 1. The disposition content (semantic core — adjudication-ready)

```json
{
  "schema": "integrated-validation-machinery-defect-disposition/v1",
  "defectId": "RT-G24V-01",
  "resolution": "repaired — production CLI loads canonical G14 applicability as non-optional hash-bound input with live byte-exact re-derivation; absent/malformed/stale/drifted input fails closed before verdict; landed in first convergence batch op8 inside merge 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810",
  "authority": "CTO 92b0dc2b (waiver rejected, repair required) + dual independent PASS (pluto semantic-primary, alva)",
  "dispositionArtifactRef": { "path": "<see section 2>", "sha256": "<hash of the evidence artifact>" }
}
```

The evidence artifact the ref binds: a dedicated JSON recording repair patch sha256 `26d65d1d…`, landed merge commit, canon artifact identity (20/37 effect-class canon with per-entry rationale), production-path positive-control evidence, and the binding-run obligation (class-applicable UAT-G14 negative probes with exact trigger errors — pluto's residual obligation, which the disposition record must carry into ceremony evidence).

## 2. The wiring problem — two machine facts and a circularity trap

- The validator recomputes `dispositionArtifactRef` bytes through containment-enforced `artifactHashProbe` — the artifact must exist inside the validation artifact-root.
- The collector copies only authority/matrix inputs into `artifacts/_inputs/` (IVC-R2 bundle-containment shape). The `--dispositions` input is NOT copied, and no mechanism places disposition evidence in the bundle.
- **Circularity trap**: the ref cannot point at the dispositions input file itself — a file cannot contain its own sha256.

## 3. Options for adjudication

**Option A — validation-time root composition (zero machinery change).** The pin-ceremony validation procedure places the adjudicated disposition evidence artifact at a non-reserved bundle path (e.g. `artifacts/dispositions/rt-g24v-01-evidence.json`) before validation; the dispositions input references that path+hash. Pro: no product change, executable now. Con: bundle not self-contained at collection time; ceremony procedure becomes load-bearing manual step — exactly the class of step the machinery doctrine distrusts.

**Option B — collector copies dispositions input + evidence into bundle (small batch-2 machinery patch).** Extend the IVC-R2 shape: when `--dispositions` is passed, copy its exact trust-verified bytes into `artifacts/_inputs/dispositions.json` — same TOCTOU-safe buffer copy as authority/matrix. Evidence artifact still needs placement — but see option C.

**Option C — self-contained evidence-in-disposition (recommended).** The artifactRef binds not a separate document but a dedicated evidence key embedded in the bundle by the collector from an explicit `--disposition-evidence <path>` input (byte-copied like other inputs, no circularity since the hash covers the evidence file, not the index). Cleanest closure but the largest change: new CLI input + copy + docs.

**Recommendation**: A for the imminent ceremony (documented as ceremony procedure, honestly labeled manual), B+C designed properly for batch 2. The circularity trap and containment enforcement make ad-hoc improvisation impossible — this is machinery working as intended, and the resolution should be adjudicated, not improvised.

## 4. Adjacent machinery note — artifact-root UX defect (minor, batch-2 candidate)

The rehearsal's "unreadable for recomputation" cascade was invocation error: artifact-root must be the pack-output root, not its `artifacts/` subdirectory — paths in the pack already carry the `artifacts/` prefix, so pointing root at the artifacts dir double-segments. Zero defects in the validator itself; the usage string could disambiguate. Recorded as batch-2 trivial hardening candidate.
