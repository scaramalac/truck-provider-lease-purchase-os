# Second independent review — HV-3 G14 derivation CRLF-refusal corrective (2026-12-18, code-health)

**Verdict: PASS — second independent PASS. Defect chain reproduced end-to-end on this CRLF
host; refusal behavior exact; non-regression proven at artifact-hash level. Dual-PASS
requirement now satisfied** (release-tester `531ac456` first, this review second).

Patch: `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-2026-12-18.patch`
Review method: canon-blob extraction, LF-pinned application to pristine blob bytes in scratch
(never the CRLF-mutated working tree), direct lib-level behavioral reproduction both polarities.

## Mechanical chain — exact

- patch sha256 `b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f`,
  7336 bytes, 0 CR — exact as claimed.
- Application to canonical blob bytes succeeds; application to the CRLF working tree fails —
  the by-now-familiar hazard, noted for batch-assembly procedure (LF-pinned application only).

## Defect chain — independently reproduced on this host

1. **Contamination confirmed**: working-tree `tests/fixtures/certification/eg-meta.json`
   carries 310 CR bytes (6869 bytes) vs canon blob 0 CR (6559 bytes) — exactly qa's measurement.
   (Noted asymmetrically: `g14-effect-class-canon.json` is LF-clean on this checkout —
   contamination is per-file, host/checkout-history dependent.)
2. **Pre-patch silent acceptance confirmed**: unpatched `deriveG14Applicability` accepts the
   CRLF-contaminated input with 0 errors and emits a full artifact.
3. **Host-dependent artifact identity confirmed**: artifact derived from CRLF input hashes
   `7488cc4865b191b8` vs canonical-input derivation `efda73437520090d` — divergent. The
   embedded `sourceEgMetaSha256` binds the contaminated bytes, so downstream byte-exact
   comparison fails downstream with the misattributed "stale/drifted/substituted" error —
   the true cause invisible, exactly as qa's section 2 documents. CI-invisible on Linux.

## Patched behavior — both polarities verified

**Negative polarity**: patched lib refuses the CRLF-contaminated input — exactly 1 error,
`eg-meta input contains a CR byte at offset 1` with exact byte-offset attribution and correct
operator procedure (canonical blob extraction, never host-checkout bytes). Artifact empty —
**no hash is ever emitted for contaminated input**, fail-closed as designed.

**Positive polarity / non-regression**: patched lib on canonical LF blob inputs produces an
artifact whose hash is **byte-identical to the pre-patch clean derivation** (`efda73437520090d`).
The refusal layer adds zero behavioral delta for clean inputs — the strongest available
non-regression evidence short of the full fixture suite, which release-tester's first review
already executed (56/56).

## Semantic notes

1. Refuse-over-normalize endorsed, reinforcing release-tester: silent normalization would
   convert procedural provenance violations into invisible passes — the exact
   hidden-provenance shape of the alva measurement erratum. Refusal makes the correct
   procedure structural. This matches the CTO A2/A4 machine-enforcement doctrine direction.
2. The test-harness `canonicalFixtureDir()` normalization (split/join CRLF→LF) is acceptable
   for test fixtures — tests are host-invariant machinery, not certification evidence. It
   would be unacceptable in the derivation or evidence path itself, and the patch correctly
   does not use it there.
3. The patch composes with the exact-byte-hardening family (ci-doctor generate-gate-c-scan
   patch, independently PASSed here earlier) — same epistemic class: blob-byte identity
   enforcement over host-checkout trust. Batch assembly should treat these as a coherent
   family.

## Non-authorizations

Nothing herein lands the patch; review verdict only for the governed corrective-batch channel.

