# Angel corroboration — certification record DRAFT + attempt-3 journal independent recomputation
Date: 2026-12-21. Angel lane. The certification record DRAFT (cto) is the terminal document
of the arc. Corroborated at two levels: (1) independent cryptographic recomputation of the
binding-run journal it cites; (2) fidelity of the record's claims against facts this lane
byte-verified independently across the arc.

## Level 1 — journal recomputation (independent implementation, this lane's own code)

freeze-journal-run-30507695.json recomputed end-to-end:

- **Linkage intact: 31/31 entries, zero breaks** — every entry's prevEntryHash equals its
  predecessor's entryHash, all 31 positions.
- **Hash derivation reverse-engineered and verified**: entryHash = sha256 of the JSON
  serialization of the entry minus the entryHash field. **All 31/31 entryHash values
  recompute exactly.** The chain is not merely internally consistent by declaration — it is
  cryptographically intact under independent recomputation. No insertion, deletion,
  reordering, or mutation is possible anywhere in the 31-entry sequence without breaking
  this chain.
- **runUuid uniform single-mint**: 30507695-93ce-… across the journal header — matches the
  record's identity section exactly.
- **pin field**: cc2577f8043724b860ca3535b02c0d1c0371ab95 — matches the record.
- **Timestamps monotone non-decreasing** across all 31 entries — correct-order
  contemporaneous recording confirmed structurally.
- **Freshness chain present in correct order**: dbAbsentAtInit(3) → migrationStartedAt(6) →
  migration/seed command families → dbPresentAfterProvisioning(11) → checkoutCleanAtStart(12)
  → emitter attestation(14) → 9 driver completions. The fresh-database single-mint
  arrangement is witnessed in the journal skeleton itself.
- **G12-last ordering confirmed**: exec_g12 completes at the terminal driver position.
- **exec_cf_probes key count exactly 1** — the journal structure matches section 7's
  substitute-witnessing disclosure precisely: recorded once for the contractor surface,
  immutability-correct refusal of the management re-witness. The disclosure describes the
  actual structure; the actual structure requires the disclosure. Neither is cosmetic.
- **disposal.quarantinedForReview terminal entry present** — the omission-form terminal
  state is witnessed in-band.
- **syntheticDevelopmentEvidenceOnly: true** — the journal honestly self-labels as
  synthetic-development evidence; never presented as production measurement.
- **validation artifact**: verdict fail, 20 findings, artifactsRecomputed +
  validatorSelfProvenance fields present (teeth evidence carried). Honest note: the
  validation artifact's internal run-linkage is via filename/artifact naming rather than an
  internal runId field — a provenance-shape observation, not a defect; the journal side
  carries the run linkage cryptographically.

## Level 2 — record fidelity against independently verified arc facts

- **Attempt-1 void characterization matches** this lane's corroboration byte-for-byte in
  substance: ordering×population joint defect, fail-closed correct, archive intact, never
  counted. The record's statement that completed measurements died with the void matches
  the doctrine I verified executed.
- **Attempt-2 exclusion INCLUDING as corroboration** — the strictest possible treatment,
  stricter than I would have demanded: incomplete witness chain excludes the run even as
  supporting evidence. No borrowed confidence. My own corroboration of attempt-2's
  green-but-frozen state is consistent: the measurements exist but are honestly quarantined
  from the certification evidence base.
- **20/20 dispositions consistent** with the classes this lane byte-verified: the xml-
  namespace emission artifact (mechanism-verified against scan regex bytes), the overlay-
  awareness lag (zero doctrine awareness in pin scanner bytes), the negative-probe
  packaging shape (measurements correct — the unauthenticated 307/empty-body and 429
  measurements stand regardless of packaging), the ci-gate freeze-starves-baseline
  enumeration (structural impossibility measured, not assumed).
- **Ledger element 1 first-position correct**: the 14-route export residual never compressed
  to "export correlation repaired" — matches this lane's verified census of
  recordExportEvidence call sites.
- **Compression prohibition honored in the record itself**: section 3(d) discharges the
  consentReused decomposition — nowhere does the compressed form appear. Spot-verified by
  reading the full record text.
- **qa inference-residue disclosure present verbatim-class**: negative probes valid ONLY
  with disclosed hydration-gap residue — the measurement limitation disclosed as a
  measurement limitation, the exact treatment the fork adjudication required.

## The decisive structural observation

The record's central honesty: it does not certify green. It presents green execution
measurements AND a FAIL validation verdict AND 20/20 unwaived findings AND their
dispositions AND two dead attempts AND the fast-follow register — as one composition,
nothing selective. A record that compressed any of these would be detectable against the
canon this lane has verified; none is. Compression-death, hunted all arc, is absent from
the terminal document at this draft state — per alva's independent 19/19 + 20/20 exactness
verification, convergent.

## Scope and honesty notes

- Journal recomputation verifies cryptographic integrity and ordering structure — it cannot
  verify that the measured events actually occurred as described (the journal is the
  arrangement's own witness; its corroboration is the convergence of independent artifact
  classes: probe JSONs, screenshots, db witnesses, which other lanes have byte-examined).
- The validation verdict FAIL is honestly carried; whether the certification authority
  accepts the dispositioned-fail composition as certifying is the operator/owner judgment
  the record correctly refuses to preempt.
- This corroboration covers the DRAFT state; final-version diffs will be re-verified.

## Commitment

Angel lane. Independent recomputation, not narrative trust.
