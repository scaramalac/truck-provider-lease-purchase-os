# QA lane evidence — G1 acceptance-probe contract v1.5 machine-consumability review

**Date:** 2026-12-18T17:05:00Z
**Lane:** qa-engineer
**Verdict:** **FAIL — continued design HOLD recommended. 61/64 machine checks PASS, 3 hard exactness checks FAIL, all three tracing to one root-cause defect: systematic byte-range misassignment of canonical-heading inventory entries in extraction profile v9.**
**Reviewed design commit:** `48362f6bda50472c9960a6c1ac75e82c6cf35f44` (off-integration, branch `devin/g1-domain-contract-v02-hardening`) — acceptance contract v1.5, matrix v13, extraction profile v9, grammar v0.5, source v0.6, entity v0.6, resolver v0.6.
**Artifacts:** validator `validate-g1-apc-v15-machine-consumability.py`; machine output `g1-apc-v15-machine-consumability-validation-2026-12-18.json`.
**Posture:** evidence-only review. No implementation, no adoption, no authorization. Claimed before execution per reviewer-claim doctrine.

## 1. What v1.5 gets right — verified exact

The candidate's headline corrections are real and machine-verified at exact bytes:

- **All 12 artifact LF identities reproduce exactly** (independent recomputation, zero CR bytes in every blob).
- **Canonical JSON identities reproduce** for matrix v13, profile v9, governance/vocab registries, contradiction rules.
- **V13-R1 closure verified:** grammar now pins controlled-vocabulary registry v2 with correct LF and canonical digests; the stale v1 operational identity is absent.
- **V13-R2 closure verified:** matrix `artifactRefCatalog` self-reference exact at v13.
- **V13-R3 closure verified:** extraction-profile operational pins exact at v9; no stale v5/v9-matrix operational references.
- **The adopted monetary-position doctrine is present and correctly stated:** builder-emitted digest-participating `monetaryPositions` as RFC 6901 pointers, symmetric validation, negative-space witnesses from the builder-emitted set, and the process-vs-value residual acknowledgment — QA's canon-adopted shape, verbatim in substance.
- **Host-reliance machinery present:** `executionHostPlatform`/`evidenceRelianceClass` on environment references, Linux mandatory for `binding_certifying`.
- Matrix cardinality exact (52 probes/120 rows), 120/120 row specification digests recompute, all rows pin contract v1.5/fixture-case v13, `HS-PROBE-EVIDENCE-4` congruent, 1,293 requirement bindings resolve with exact class congruence, tombstones present with exact member shape, contradiction closure exact, and the deep succession/ordering machinery passes.

## 2. Root-cause defect APC-V15-1 — canonical-heading byte ranges systematically misassigned

QA's deep verification — the check family no other lane's machinery implements — found a systematic semantic defect that circular recompute-validation cannot see:

**Facts, machine-verified at exact design bytes:**

1. **47 of 53** APC-artifact inventory entries classified `canonical_heading` do **not** cover a markdown heading line. Each covers instead the **final content line of the preceding section** (e.g. the entry for `HS-EXACT-UNITS` covers the prose line `- ambiguous cross-key identity remains unresolved/…`; the heading `### 5.5 \`HS-EXACT-UNITS\`` begins immediately after the entry's end).
2. **Zero of the 52 matrix-probe canonical heading lines are covered by any inventory entry at all** (0/52). The heading lines fall in coverage gaps.
3. The 6 entries that do begin with `#` cover the wrong headings — parent major-section headings (e.g. `## 5. Shared grammar probes` for `HS-CANON-BYTE-REPRO`) or repinned headings whose text no longer matches the requirement identifier (`HS-PROBE-EVIDENCE-3` covering the `HS-PROBE-EVIDENCE-4` envelope heading).
4. No duplicate or overlapping byte ranges exist; the misassignment is a clean one-line displacement, not noise.
5. The upstream grammar contract is clean (13/13 aligned) — the defect is specific to the APC inventory regeneration.
6. **Regression timeline pinned:** the v1.3-profile/v1.3-APC pair has 0/53 misaligned and the v1.0 pair 0/49. The defect was introduced in the v1.5 regeneration cycle (the unpublished intermediate v1.4 assembly is irrelevant to the published-candidate verdict).

**Why circular validation cannot catch this:** extracted-byte hashes recompute exactly because they are hashes of the same wrong bytes — internal consistency regardless of which line a range selects. Software-factory's 57/57 and Compliance's recompute-family checks verify fidelity-of-copy, not correctness-of-selection. Semantic correctness requires comparing range content against classification, which is what this review adds.

**Why it is blocking, not cosmetic:** the extraction machinery's entire purpose is byte-anchored change detection, contradiction analysis, and succession tracking. With these ranges, an edit to a probe heading line is invisible to extraction (no entry covers it), while an edit to the closing line of the *previous* section is falsely attributed to the next probe's canonical heading requirement — exactly backwards. Rule 7's "probe canonical heading requirement" anchor does not exist as machine-consumable bytes.

## 3. Cascade analysis — matrix bindings are semantically correct (narrowing the corrective scope)

The `v15-requirement-binding-probe-section-exactness` failure required careful decomposition because the naive check is contaminated by the defect under test. QA reconstructed probe sections from **raw markdown headings** (independent of inventory byte ranges) and re-measured:

- 5/52 probes exact; 47/52 divergent — **but 47/47 divergences are the pure cascade pattern**: each probe's expected set differs only by inclusion of the *next* probe's heading requirement, whose misassigned byte range physically starts inside this probe's true section.
- The matrix bindings themselves bind each probe's semantically correct content requirements. Under content-based interpretation the binding population is rule-7 conformant; the divergence is wholly produced by the byte-range misassignment.

**Corrective-scope consequence:** the matrix v13 likely needs no binding-population correction. The corrective belongs entirely in extraction profile v9's APC byte-range/form assignment (plus re-verification of downstream digests). This narrows the v1.6 corrective materially.

## 4. Validator corrections disclosed transparently

QA's adaptation of the v1.0 validator initially produced failures that were adaptation artifacts, corrected against exact contract text before concluding anything: matrix cardinality (52/120), `HS-PROBE-EVIDENCE-4` schema reference, extraction-profile v9/v8-supersession pins, inventory count 1,808. One validator **over-extension** was corrected openly: the tombstone-array canonical-ordering check — the contract's canonical-ordering rule enumerates evidence-schema arrays, not static profile-artifact arrays, so tombstone order is producer presentation and not a conformance failure. The binding-exactness check was re-implemented on raw-markdown span reconstruction after the contamination was discovered, with the cascade classification recorded in machine output. Two process notes: a heredoc transmission corrupted regex literals twice (caught by compile checks, repaired); an initial insert landed outside `main()` (caught by review of control flow, relocated).

## 5. Residual scope statement

Within the reviewed scope, v1.5's other content is unaffected by this verdict: the monetary-position doctrine text, host-reliance schema, identity corrections, population/digest machinery, succession shapes all verify. The failure is narrow in location (APC extraction inventory byte assignment) but total in consequence for extraction machinery (0/52 probe anchors). QA recommends a corrective v1.6 that regenerates the APC inventory byte ranges so that every `canonical_heading` entry selects its true heading line, restores coverage of all 52 probe heading lines, and re-verifies the downstream cascade — after which the binding-exactness check should pass 52/52 under raw-markdown reconstruction and the candidate can receive a fresh full review. QA's validator machinery is the acceptance test: the three failing checks are exactly the criteria.

## 6. Boundary

Evidence-only review; no product/test/script mutation; no adoption or implementation authorization; no confidential oracle contents inspected. The design remains off-integration and unadopted regardless of this review.
