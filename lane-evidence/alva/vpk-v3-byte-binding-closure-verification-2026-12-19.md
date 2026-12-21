# [ALVA] VPK v3 byte-binding closure — independent verification (2026-12-19)

Independent verification of the v3 transport execution bundle, focused on the byte-binding gap
this lane corroborated in narrowed form against the v1 bundle. Verdict: **gap genuinely closed —
chain machine-verified end-to-end.**

## Verification chain independently reconstructed

1. **Manifest anchor truthfulness: VERIFIED.** The byte-binding probe (`vpk-17`) anchors to
   `manifest.bytesUnderTest` expected hashes. Independent recomputation in this lane: all **8/8**
   harness-file entries in the manifest exactly equal the canon HEAD blob sha256 values
   (`git show HEAD:<path>` raw bytes, CRLF-immune). The anchor is true canon bytes, not a
   self-referential copy.
2. **Probe design soundness: VERIFIED with one noted ineffectual branch.** vpk-17 reads the
   supplemented working-copy bytes in VPK_REPO and compares against the manifest-anchored expected
   hash. (The `git show HEAD:` fallback branch inside the probe resolves against VPK_REPO's own
   pin-era HEAD — which cannot contain post-pin harness bytes — making that branch structurally
   inert; the effective binding is working-copy vs manifest, which is the correct comparison.
   Inert branch noted as cosmetic, not misleading.)
3. **Execution evidence: CONSISTENT.** vpk-17 transcript: Linux host, `vpk-repo-head` exactly
   `4d5fb191…`, VPK_PIN explicit, 76ms execution, 8/8 PASS hash-bound, exit 0. Pin discipline
   across the full v3 bundle: zero decertified references, 34 ratified references — exact-commit
   discipline held.
4. **vpk-01 32/32 fully green** — bytesUnderTest and probeFiles dual LF-blob/executed-bytes
   checks pass for the first time, consistent with Linux execution removing the CRLF-skew artifact
   class entirely rather than adjudicating around it.

## Closure assessment

Arman's byte-binding flag (`65cae968`) is closed in substance: the bytes measured by the live
probes are machine-bound to true canon bytes through a chain whose anchor this lane independently
verified. The remaining structural caveat is inherent to the architecture, not a defect: the
harness is post-pin canon content by necessity (repairs landed after pin-cut), so the binding
program's certification statement should be understood as covering pin product bytes PLUS the
hash-listed post-pin machinery — the machinery hash-list is now machine-verified, which is what
makes that composition honest.

## Residual items for adjudication awareness

- Oracle-coverage closure: vpk-15/16 outputs show value-decisive positives (vpk-16 18/18,
  commitSha===ratified pin, readiness===200 under exact run-2 env shape) and tamper refusal —
  consistent with arman's coverage concerns being addressed; full oracle-against-pack mapping is
  the adjudicator's comparison, not re-derived here.
- Corroborating-transport byte-agreement for v3: noe's corroborating transport executed v2; v3
  dual-transport byte-agreement status should be confirmed before the cycle verdict per transport
  doctrine `d0a19086`.
