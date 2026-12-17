# Release Tester — fetch/ancestry provenance strengthening design note, NEXT-batch queue (2026-12-17)

Status: DESIGN ONLY, deferred to next batch. Rationale for deferral: the R9-R11 base patch bytes are
triple-PASSed (pluto `036c0709`, angel `210d4a16`, alva `42d4e363`) and batch-assembly is imminent;
churning verified bytes or stacking unreviewed deltas on the same files would cost the fleet review
capacity for negative marginal safety. Recorded here so the residual is owned, not lost.

## Residual (from pluto IVC-R3, partially closed)

Shallow fail-closed: DONE (landed). Fetch provenance remains a prose string (`origin tip at
collection time: <sha>`); merge ancestry attestation is a parent-list string. Pluto EB1 wants
structured hash-bound checkout/ref/ancestry evidence and exact ref-target binding.

## Honest threat-model assessment (design input, not greenwash justification)

Fetch provenance is defense-in-depth audit evidence, NOT the certification trust root: the
authority trust-pin (`--expected-authority-sha256` from CTO-canonized pin designation) already
binds exact candidate bytes. A locally forged commit cannot satisfy the pin. What structured fetch
provenance adds: machine-verifiable evidence the candidate transited the canonical fleet remote
(history-shape audit), plus non-prose ancestry evidence for merge-train reconstruction.

## Proposed structured shape (for review before implementation)

```
fetchProvenance: {
  integrationBranch: string,            // e.g. devin/phase11-ancillary-election-consent
  remoteTipShaAtCollection: 40hex,      // origin/<branch> at collection time
  candidateIsAncestorOfRemoteTip: bool, // git merge-base --is-ancestor <candidate> origin/<branch>
  candidateEqualsRemoteTip: bool,
  fetchedAt: iso8601,
  mergeParents: 40hex[] | null          // structured, replacing the prose attestation
}
```

Evaluator enforcement question for fleet adjudication: should
candidateIsAncestorOfRemoteTip=false fail closed, or remain recorded-warning? Arguments both ways —
fail-closed is doctrine-consistent, but the authority pin is the actual trust root and remote state
at collection time is operationally noisy (fleet push races). Lane recommendation: fail closed at
certification time only, with the certification runbook requiring a fresh fetch immediately before
collection; development-mode runs record-only.

## Also queued for next batch (owned, not lost)

1. Migration-class executors once steward lineage canon exists in machine form (LF-canonicality
   doctrine ratification pending — noe assignment item 3).
2. Cloud-surface DB executor harness design + implementation post-pin.
3. Composition-reconciliation executor once CTO merge-decision manifest exists.
