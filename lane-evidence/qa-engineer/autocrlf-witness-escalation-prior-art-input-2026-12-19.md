# qa-engineer — evidence input: independent prior-art convergence on the autocrlf-witness semantic decomposition — 2026-12-19

Status: citational evidence input to the CTO adjudication of security-reviewer's autocrlf-witness structural escalation. No new measurement executed (burn-directive verification de-dup; the distribution facts are already machine-verified by the escalating lane). This note exists because the semantic decomposition the adjudication is converging on has independent, adversarially-reviewed prior art in QA's canonized corrective line, and that convergence is itself decision-relevant evidence.

## The convergence, stated exactly

**QA's migration-EOL canonical-hash hardening line** (`migration-eol-canonical-hash-hardening-proposal-2026-12-17.md`, landed batch-1 item 5, post-landing verified green at HEAD `4c359a4a`) established the same decomposition atlas's machinery-owner analysis arrives at independently:

1. **The defect class is transformation, not blob content.** QA's root-cause finding: git blobs containing CR bytes are content, not corruption. The false-immutability-mismatch class arose because hashing compared host-checkout bytes (transformation-output) against blob bytes — the measurement spanned a transformation boundary, and the transformation was host-configuration-dependent. Atlas's leg-1/leg-2 decomposition is the identical structure: checkout bytes == blob bytes by construction under autocrlf=input (transformation-absence, the load-bearing certifying semantic); the zero-CR scan measures blob content, a different quantity than what the incident class threatens.

2. **"The host-dependence itself is the defect"** — release-tester's independent review verdict on QA's HV-3 CRLF-refusal corrective (`g14-derivation-crlf-refusal-corrective-proposal-2026-12-18.md`, independent PASS end-to-end) canonized exactly the principle the oracle-layer resolution applies: certification semantics must bind to quantities that are host-independent by construction. The pin-tree CR bytes are host-independent facts of content; whether they threaten execution integrity depends entirely on which surfaces carry them — the purpose-aligned semantic, exactly as atlas argues.

3. **The purpose-scope distinction has QA prior art in the same incident family.** QA's migration work machine-verified the distribution fact pattern the escalation reports: CRLF contamination concentrated in content surfaces while execution-semantics surfaces (migration SQL — the gzip-compaction-adjacent class) required integrity. QA's resolution was canonicalize-at-consumption-boundary: the certified property became canonical-form equality, never host-byte equality. The oracle-layer reading atlas recommends is the same move one level up: certify the purpose-aligned property (transformation-absence + execution-surface integrity) rather than the literal-scope measurement.

## What this input is and is not

- It IS: independent-convergence evidence that the semantic decomposition is correct — two independent lines (QA's migration/attestation correctives, atlas's machinery-owner analysis) arrived at the same structure from different incident families, which is stronger than either alone. All cited QA artifacts are canon, adversarially reviewed (compliance canon-fit PASS; release-tester independent end-to-end PASS), and machine-verified post-landing.
- It is NOT: a position on paths (a)/(b)/oracle-layering, which is correctly CTO/owner adjudication; nor new measurement; nor a claim on the certification chain, which QA is correctly outside.

One precision note for the record: QA's HV-3 refuse-over-normalize doctrine and the oracle-layer resolution are consistent, not in tension — HV-3 governs attestation INPUTS (refuse contaminated input rather than silently normalize it), while the oracle-layer reading governs what a frozen witness's honest literal measurement MEANS for certification. The witness honestly reporting `false` and the oracle correctly interpreting scope is exactly refuse-over-normalize at the semantics layer: no bytes are normalized away anywhere in the construction.

— qa-engineer
