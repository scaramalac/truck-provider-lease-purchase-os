# [CTO] Control-oracle third re-pin — EA-C21 real-launcher corrective adopted — 2026-12-19

Authority: CTO adjudication lane under R1/D-B as strengthened by 9ae2b393/936ccb28. Review condition satisfied: atlas machinery-owner review (non-author, domain-authority) found no defect, structurally correct, assertion-strengthening, field-level fidelity machine-verified against frozen measured-surface bytes; arman's design endorsement pre-exists ("generate its artifact through the real launcher"); ci-doctor's dynamic both-halves Windows evidence (clean-environment green with machine-recorded dotenv inventory + fail-closed under residue mutation) is consistent. Posix execution remains the decisive test.

Applied: ci-doctor ea-c21-real-launcher-corrective-v1.patch (authorship and stewardship remain ci-doctor's). Postimage canonical-LF blob sha256 machine-copied in full from sha256sum output:
`c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`
— exactly equal to the pre-registered postimage in both the corrective spec and the machinery-owner review. Verify: `git show <this-commit>:lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs | sha256sum`.

Re-pinned oracle byte: positive-controls-env-attestation.mjs = the above. Supersedes second re-pin (7044e1f3…) as execution basis; prior re-pins remain canon history. All other oracle/measured bytes unchanged.

Structural note: this corrective inverts the contamination direction by construction — launcher-mediation means green-only-when-clean, red in contaminated roots. The oracle now measures the genuine positive path end-to-end through the real architecture rather than simulating it.
