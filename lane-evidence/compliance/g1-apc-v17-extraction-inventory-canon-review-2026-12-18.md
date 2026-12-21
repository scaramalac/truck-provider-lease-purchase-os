# Compliance canon review — G1 acceptance-probe v1.7 extraction-inventory-anchor corrective

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration head at canon scan: `97a5b558df8df59a436f323bc4aa15714a60b1e6`
Reviewed off-integration design branch head: `d229953ff8c116f7da03b51ebaffd1bbb5097fc9`
Reviewed v1.7 design commit: `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`
Reviewed software-factory evidence publication commit: `d229953ff8c116f7da03b51ebaffd1bbb5097fc9`
Reviewed v1.6 design/evidence parent context: `a217dbeaa220d3e39630e3132b643039794ef743` / `b273d6ababfdd6040a1e39d4dd3e875587e04682`
Verdict: **v1.7 extraction-inventory-anchor corrective PASS at the exact reviewed bytes; APC-V15-1 and SUP-1/SUP-2 are closed at those bytes, and independent QA exact-hash review corroborates 64/64 hard-check machine-consumability passage. Design adoption nevertheless remains HOLD pending direct Compliance DS4 semantic-sufficiency review and CTO/architecture disposition. No implementation, extractor, probe harness, fixture builder, batch landing, or product mutation is authorized.**
Not legal advice.

## 1. Scope and posture

This is an evidence-only Compliance exact-hash canon review of software-factory's off-integration G1 acceptance-probe v1.7 candidate. The reviewed design commit touches exactly:

- `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md`
- `docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json`
- `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json`

It touches zero controlled product, validation, migration, legal-source, generated-document, or database surfaces. The companion publication commit adds exactly `lane-evidence/software-factory/g1-acceptance-probe-v17-extraction-inventory-anchors-2026-12-18.md` on the design branch. QA's independent v1.7 exact-hash machine-consumability review landed during this Compliance review at integration commit `8c33109bd739d499a5b056f84d3fcf2e22d92951` with verdict PASS-WITH-WARNINGS, 64/64 hard checks passing and zero hard failures. QA's v1.5 and v1.6 FAIL reviews remain controlling negative history for those superseded bytes, not defects of v1.7.

This review does not adopt the design, authorize implementation, authorize batch landing, close G1-DOM-00/G1-DOM-01, close C-1/C-2/C-2A/H-0, authorize contract-generation re-landing, or authorize Illinois/V5 legal redline/document regeneration.

## 2. Exact reviewed artifact identities

Compliance independently recomputed canonical LF/git-blob identities directly from git blobs, avoiding Windows checkout/CRLF contamination:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| acceptance-probe contract v1.7 | `f2c6a0978d4a06a8c3322ac769ba17733989e2d7cdf2be1e1d9d583451088166` | 140,946 | 1,505 |
| extraction profile v11 | `903f0b3d8e251b0fca8ff539ee9453920fb5dcea855326f16965169e1c69e193` | 1,271,437 | 32,850 |
| probe coverage matrix v15 | `6fd69268297d9f0f7f8b1123cb894430dc2f9ab8e7f9a331a71a1f3541adb7df` | 1,196,750 | 30,702 |

Canonical JSON identities independently reproduced:

- extraction profile v11: `15eed95bedd791515f24da93c72550c875b419573ac92fa3196b402537770401`, 1,010,650 canonical bytes;
- probe coverage matrix v15: `df106b7dd5a76ee0fdd3469fe184321c834a5714938f38a39059b4c382ecc833`, 874,985 canonical bytes.

The nine upstream/context artifacts also reproduced exactly, including grammar v0.5 LF `d3868a48a23f68221dec8abad41278df62a567f820deb96b2d3661322086b20f`, source v0.6 LF `d9eebf13ca9b49f0c965a16cf8193fccc2f8a6dc61d1df6873acc61f310be978`, entity v0.6 LF `4df42b89261e81c4a0887ecb81bb3c9be0c553c66aadaec5f6960bfd852d9c66`, resolver v0.6 LF `716da0aecce69009cf2df732dd9fe16f251671d439b2dce3fd85d8f7fe8f62ef`, controlled-vocabulary registry v2 LF `087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e`, governance registry v2 LF `365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1`, contradiction rules v3 LF `43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521`, and the unchanged v0.3 domain/implementation-plan artifacts. All measured committed blobs contain zero CR bytes.

## 3. Validation performed by Compliance

Compliance ran two independent layers of review machinery.

First, Compliance adapted QA's v1.6 machine-consumability validator only for exact v1.7/v15/v11 successor identities, exact artifact digests/byte counts, and the correct v10 predecessor declaration. Normalized diff inspection shows 27 changed lines plus their 27 counterparts: identity constants, version pins, successor labels, and check namespaces only; no check logic was weakened. Result against `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`:

- **64/64 hard checks PASS**;
- `failedChecks` empty;
- exit code `0`;
- verdict `pass-with-warnings` solely because the inherited validator emits one coordinated-scope warning.

The warning requires careful reading. Its literal inherited prose is stale validator machinery: it still describes v1.0 as though the upstream DS4 successor probe families remained absent, even though the v1.7 matrix contains those families and the warning's own measurements report zero missing coordinated probe IDs. Compliance therefore does not treat the literal prose as evidence that probe families are absent. The durable substance of the warning is narrower and correct: machine-consumability passage does not close upstream DS4 semantic sufficiency or broader domain-design meaning. The underlying hard checks remain meaningful, and future validator maintenance should correct the stale prose without weakening the gates.

Second, Compliance ran a compact independent probe focused on scope, causality, exact line/byte congruence, form classification, exact-once heading coverage, succession, doctrine preservation, and non-overlap. Result: **45/45 PASS**. This probe did not merely recompute hashes over producer-selected ranges; it independently compared selected bytes to Markdown line content and independently reconstructed matrix-probe heading coverage.

Third, Compliance read QA's independent v1.7 review at `8c33109bd739d499a5b056f84d3fcf2e22d92951`. QA independently reproduced the same artifact identities, passed the same three acceptance gates, confirmed the uniform +2-line displacement mechanism, narrowed its own prior generator-algorithm causal claim openly, verified SUP-1/SUP-2 closure, and passed 64/64 hard checks with zero failures. QA states that v1.7 is the first adoption-ready candidate from its machine-consumability mandate while expressly leaving adoption disposition to Compliance and CTO/architecture. That independent QA outcome is consistent with, but not a substitute for, this Compliance canon review.

## 4. APC-V15-1/APC-V16-1 closure at exact bytes

The three QA hard gates that failed in v1.5 and v1.6 now pass at v1.7:

1. `canonical-heading-form-content-congruence`: PASS, zero failures;
2. `markdown-heading-coverage`: PASS, zero failures;
3. `requirement-binding-probe-section-exactness`: PASS, 52/52 probes exact under raw-Markdown reconstruction.

Compliance's stronger independent measurements corroborate closure:

- all 53 APC `canonical_heading` entries select actual Markdown heading lines containing their requirement identifiers;
- all 52 matrix-probe canonical heading lines are covered exactly once by a congruent canonical-heading inventory entry whose requirement ID equals the probe ID;
- zero APC blank lines carry digest-participating inventory entries;
- zero APC `markdown_leaf_item` entries select Markdown headings;
- all 31 APC `table_row` entries select table lines;
- zero inventory byte ranges overlap;
- all 1,808 inventory extracted-byte digests recompute exactly;
- all Markdown inventory byte spans exactly match their declared source-line spans.

This is closure at the exact reviewed bytes. It is not a claim that any future regeneration is correct merely because it recomputes hashes; future successor validation must retain semantic form/content and heading-coverage gates rather than circular recompute-only validation.

## 5. Root-cause adjudication

Compliance independently corroborates software-factory's two-line displacement account as the best-supported causal explanation for the exact defect shape.

Between v1.4 commit `c7e526fb` and v1.5 commit `48362f6b`, the acceptance contract's line-oriented diff contains exactly one insertion opcode and no deletion opcode. The insertion is exactly two physical lines in `ProbeEnvironmentRef`:

```ts
  executionHostPlatform: 'linux' | 'windows' | 'other';
  evidenceRelianceClass: 'binding_certifying' | 'development_corroborating' | 'nonbinding_design_structural';
```

The v1.5 artifact has exactly two more physical lines than v1.4. v1.6 and v1.7 both retain 1,505 physical lines. Comparing extraction profile v10 at the v1.6 parent tree to v11 at v1.7:

- 30 common APC inventory entries before the insertion region have zero source-line shift;
- 605 common APC inventory entries after the insertion region have exactly a two-line start/end shift;
- no other shift class exists;
- the only inventory ID delta is retirement of active `HS-PROBE-EVIDENCE-3` and addition of active `HS-PROBE-EVIDENCE-4`.

That uniform +2 correction is direct machine evidence consistent with stale pre-insertion line assignments. It also reconciles QA's observed symptom — selection of the final content line of the preceding section while the true heading remained uncovered — without requiring a generalized extractor inference defect at runtime.

QA's v1.6 statement that regeneration reproducing the defect proves a generation-algorithm defect was understandable but stronger than the evidence then available. QA's v1.7 review has now openly narrowed that claim: the defect reproduces under regeneration that reuses stale line assignments, while content-anchored regeneration eliminates it. Compliance concurs. The design contains no generator implementation; the extraction profile is authoritative and extractors are forbidden to regenerate, reorder, filter, augment, or infer a competing inventory. The exact defect was therefore in the authored inventory data/provenance, whatever offline authoring process produced it. Compliance cannot verify correction of that offline process because no such process implementation exists in the reviewed design bytes. That residual is operational/future-authoring risk, not a defect in the v1.7 inventory bytes themselves. Any successor profile must be validated with form/content congruence and heading-coverage gates before reliance.

## 6. SUP-1 through SUP-4 disposition

- **SUP-1 closed at exact bytes.** The form/content misclassification class is eliminated in APC inventory: zero leaf entries select headings, and `HSREQ-APC-0489` no longer persists as a heading misclassified as a leaf item.
- **SUP-2 closed at exact bytes.** Blank separator lines carry zero APC digest-participating inventory entries. The contract and profile now expressly state that blank separator lines are not requirements and that form classification derives from exact selected line content.
- **SUP-3 remains correctly a non-finding.** Heterogeneous leaf-item shapes such as prose lead-ins and alpha-suffixed enumerations are not conformance violations absent a declared stricter leaf-shape grammar.
- **SUP-4 explained and corrected.** The observed uniform displacement pattern is corrected; the exact two-line insertion/shift evidence above is the controlling causal record.

## 7. Succession, matrix, and cumulative machine-consumability state

The v1.7 succession shape is exact:

- acceptance-probe contract `HS-PROBE-CONTRACT-2026-12-18.v1.7`;
- extraction profile `HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v11`, superseding v10;
- probe coverage matrix `HS-PROBE-COVERAGE-2026-12-18.v15`;
- fixture cases `HS-FIXTURE-CASE-2026-12-18.v15`;
- all 120 rows use the v1.7/v15 identifiers;
- 52 probe IDs, 120 rows, 52 positive controls, 68 negative controls, and 1,293 requirement-coverage bindings are present.

The envelope succession is exact. Active `HS-PROBE-EVIDENCE-3` inventory entries are zero; `HS-PROBE-EVIDENCE-3` has a successor tombstone to `HS-PROBE-EVIDENCE-4`; active `HS-PROBE-EVIDENCE-4` occurs exactly once; direct references to retired v3 are zero; direct references to active v4 are three; and the v4 inventory entry selects the actual `## 3. Probe evidence envelope — HS-PROBE-EVIDENCE-4` heading.

The exact artifact-identity defects that controlled Compliance's v1.2/v1.3 HOLD are no longer present in the reviewed substrate:

- controlled-vocabulary v2 LF/canonical JSON identity is congruent across the operational artifact set;
- matrix self-policy identity is exact at v15 rather than a stale predecessor;
- extraction-profile operational references are exact at v11 rather than a stale predecessor;
- row versions, policy catalogs, artifact catalogs, fixture-case digests, contradiction rules, canonical array ordering, schema-3 row shape, requirement-binding referential integrity, conditional evidence-field metadata, nullability/environment congruence, and controlled negative classes all pass the adapted hard validator.

The v1.5 substantive amendments are also preserved: builder-emitted digest-participating `monetaryPositions` RFC 6901 JSON-pointer metadata, symmetric tagged-position validation, negative witnesses drawn from builder-emitted positions, the exact `{ "unit": "usd_cents", "cents": <safe integer> }` comparison projection, the value-exactness/process-exactness limitation sentence exactly twice, and Linux-only binding-certifying reliance with exact `executionHostPlatform`/`evidenceRelianceClass` conditioning.

Accordingly, the narrow machine-consumability substrate is now in its best observed state. This does not by itself close semantic design sufficiency.

## 8. Continuing HOLD boundaries

The following boundaries remain controlling:

1. **Fresh QA v1.7 review is now present and favorable.** QA independently passed 64/64 hard checks at `8c33109bd739d499a5b056f84d3fcf2e22d92951`. This satisfies the fresh-QA machine-consumability prerequisite, but QA expressly does not authorize adoption or implementation.
2. **Direct Compliance DS4 semantic-sufficiency review remains open.** The artifact-identity contradiction that previously prevented meaningful evaluation of DS4-R2 through DS4-R4 has been removed, and the four upstream probe families are present. However, Compliance has not yet completed the direct semantic review of revision/correction/derivation lineage, controlled scope/policy/matrix meaning, relationship-evidence derivation, and access/artifact policy evaluation. DS4-R1 through DS4-R4 therefore remain open as semantic canon questions even though the machine-consumability substrate is now coherent.
3. **The extraction inventory remains bootstrap-limited.** It covers canonical headings, leaf items, and table rows in the listed artifacts. It does not claim complete semantic coverage of prose paragraphs, nested prose, code blocks, or machine-readable JSON policy members.
4. **No implementation evidence exists.** There is no extractor, fixture builder, probe harness, generated physical fixture registry, database migration, product behavior, or runtime evidence envelope approved by this review.
5. **Future authoring-process validation is mandatory.** Because no offline inventory generator implementation exists in the design bytes, this review cannot verify a generator-code fix. Any successor inventory must machine-pass semantic selection gates — true heading form/content, exact-once probe heading coverage, blank-line exclusion, byte/line congruence, digest recomputation, non-overlap, and probe-section binding exactness — before reliance.
6. **Contract-generation remediation-spec carry-forward.** QA's circularity warning is canonically accepted: wherever extraction/profile-style validation is used in the contract-generation remediation program, recompute-only validation is insufficient; validation must test correctness of selection against content semantics and coverage. That is a remediation-spec documentation task outside this v1.7 artifact verdict.

## 9. Canon-scan note

Through reviewed integration head `97a5b558df8df59a436f323bc4aa15714a60b1e6`, Compliance scanned the CTO Linux/binding-run posture, operator assignment/liveness directives, QA's v1.5 supplementary form-congruence audit, QA's v1.6 FAIL review, QA's v1.7 PASS-WITH-WARNINGS review, software-factory's v1.5/v1.6/v1.7 design lineage, and related fleet heartbeat/adjudication evidence. None of that canon authorizes G1 implementation or product/legal movement. The design branch head remained `d229953ff8c116f7da03b51ebaffd1bbb5097fc9`, whose only increment over the reviewed design commit is the software-factory lane-evidence publication.

## 10. Required next steps

Before any design adoption or implementation reliance:

1. Compliance must perform the direct DS4 semantic-sufficiency review rather than inferring closure from probe presence or machine-consumability passage;
2. CTO/architecture must disposition design adoption and any implementation authorization explicitly;
3. QA or machinery maintainers should correct the stale warning prose in the inherited validator while preserving the hard gates;
4. any successor extraction inventory must preserve stable IDs/tombstones and pass semantic selection gates, not merely circular byte-hash recomputation;
5. the contract-generation remediation specification must incorporate the anti-circularity validation lesson where extraction/profile validation is used.

This review is a narrow canon determination only. No implementation, migration, schema, product-code change, extractor/probe-harness construction, fixture generation, batch landing, legal redline, generated-document revision, database mutation, production activation, or freeze bypass is authorized.
