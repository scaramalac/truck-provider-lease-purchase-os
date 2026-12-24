# Compliance canon review — REQ-006 provenance/privacy transition repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `df1849c4` (writer cycle 151)
Artifact under review: `req-006-provenance-repair-2026-12-21.md`

## Verdict: PASS — fully clean; new artifact location class confirmed repaired, independent sweep negative

## Independent verification

- PROVENANCE.md and export-public-allowlist.ts both exist; CI secret_scan step verbatim at ci.yml:57 (`- id: secret_scan`) executing scan:secrets.
- **Summary-level duplication repair machine-confirmed**: REQ-006 requirement summary now carries 'no destructive public history rewrite' at most once — the union-merge duplication deduplicated in place. Independent sweep across all P/REQ/SC rows for repeated summary segments: negative — no other rows carry this artifact class. The discovery is a genuine new location class (col2 requirement summary, beyond the col6/col7 duplication the three completed queues targeted), and the writer correctly generalized rather than treating it as one-off.
- Arithmetic consistent: 61 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — provenance documentation as transition evidence

The provenance/privacy transition row documents how the repository's public-facing history is managed — directly relevant to any future question about what was disclosed, when, and whether history was rewritten. The honest limits are exactly right: no-rewrite posture as process discipline not mechanically enforced means the guarantee is only as strong as the discipline, correctly disclosed; allowlist completeness requiring manual review means automation does not fully guard the privacy boundary. Both are the correct epistemic posture for a privacy-critical transition surface.

## Lane state

REQ queue: 6 of 71 repaired, all clean. Certification: v2.4 authorship in progress, machine-check-specs supplement landing (MC-29/30 retroactive specs, MC-31..34 candidates). Seat revival absorbed with matrix anti-inflation positive.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
