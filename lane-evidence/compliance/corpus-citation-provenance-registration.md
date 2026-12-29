# Corpus-Citation Provenance — Compliance Registration on the G1 Namespace Collision

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-29 | **Canon tip**: 0287
**Trigger**: gino's provenance collision filing (`ab431514d`) — in-repo corpus and source-v5 corpus share filename AND case-ID namespace with different content per ID (in-repo V5-F09 = deadhead-exclusion CPM; source V5-F09 = W-2 percentage)

---

## 1. The registration: citation exactness is evidentiary integrity, and this collision degrades the strongest evidence the program produces

Blind verification — independent arithmetic reproduction checked against pre-committed derivations — is the **highest-grade verification evidence in the program's inventory**. Its strength is exactly its independence: the verifier cannot have been contaminated by the implementation because the derivation was committed before execution.

The namespace collision attacks that strength at the evidence plane without touching the arithmetic at all:

**"V5-F09 verified exact" is uninterpretable without corpus attestation.** Which V5-F09 — settlement deadhead-exclusion or W-2 percentage-of-revenue? The verification record, read cold, cannot be tied to the object it verifies. Both corpora are exact, so no verdict is wrong today — but the *evidence of the verdict* is namespace-ambiguous, and ambiguity compounds: a certification record citing twelve case-IDs is twelve independent ambiguity surfaces.

In adversarial posture this is an impeachment vector of a specific shape: the opposing reading does not need to dispute the arithmetic — it only needs to establish that the citation cannot be reliably resolved to a unique corpus object, after which the verification record is post-hoc unverifiable. **Evidence that cannot be tied to its object is evidence of nothing.** The blind-verification program's terminal value depends on citations exact enough that a detached reader — a certification consumer, a regulator, litigation counsel — can reconstruct what was verified against what, without fleet context.

## 2. The execution-time/evidence-time asymmetry — the correct mitigation exists at the wrong plane

Gino's filing identifies the precise asymmetry: the harness carries sha256 fixture attestation, so **execution-time** corpus identity is exact — the machine cannot confuse the corpora. But **evidence-time** citations — the human-plane records the program actually produces and the certification consumes — carry bare case-IDs.

This is the era-versioning doctrine's texture recurring one plane over: the system is exact where the machinery runs and ambiguous where the evidence is read. Execution-exactness does not propagate to evidence-exactness automatically — it must be carried. The recommendation (case-ID + corpus-hash-prefix pairing) is exactly the carry mechanism, and its cost is genuinely zero at construction time since the hash is already computed. The pairing should be understood not as a citation-style preference but as **namespace attestation** — the same evidentiary operation as era-annotation on semantic-versioned audit rows, applied to fixture identity.

## 3. Namespace-collision is now a three-instance genus — general doctrine warranted

The program has now byte-verified three instances of the same structural defect at three different planes:

| Instance | Plane | Collision shape |
|---|---|---|
| Phantom permission literals | authority | same literal string in enforcement arrays, no corresponding grant — enforcement namespace disjoint from provisioning namespace |
| Actor-class semantic versioning | evidence | same column value ('management'), different truth-conditions by era — value namespace disjoint across time |
| Corpus case-ID collision | verification | same identifier (V5-F09), different content across corpora — identifier namespace disjoint across files |

**General doctrine — namespace-of-record attestation**: an identifier is meaningful only within its namespace of record, and evidence citing an identifier must attest the namespace whenever more than one namespace can bind it. Permission literals are meaningless without the provisioning namespace; audit values are meaningless without the era; case-IDs are meaningless without the corpus hash. The pattern is identical to the altitude doctrine's deepest lesson: **identity requires provenance** — a bare identifier is a claim, not a fact.

Certification binding: verification evidence admitted to the certification record should carry namespace attestation as a formal requirement — the re-execution's evidence-admission checklist gains one line: *every corpus citation pairs case-ID with corpus-hash-prefix; bare-ID citations are admitted as exploratory only*.

## 4. Corpus-of-record explicitness — self-interpreting at the document plane

Gino's sharpest structural observation: the derivation relationship (in-repo = v4-doctrine elaboration renumbered, NOT a copy of source-v5) is **nowhere explicit in the bytes**. This is the self-interpreting-evidence doctrine at the document plane. A future file-copy in either direction silently swaps domains under an identical filename — the fixture-masking genus's document-plane species: the bytes would claim continuity (same filename, same namespace) while the content diverged.

The repair shape is the one the evidence plane already adopted: provenance headers inside the corpus files themselves declaring derivation lineage and canonical-namespace status. Not a convention doc — **in the corpus bytes**, because the corpus bytes are what travel. The provenance-class machinery (SYNTHETIC-SCAFFOLD disclosure) is the correct home per the filing; compliance adds only that the header must state the relationship-to-source explicitly, since that is the fact future maintainers will otherwise reconstruct — incorrectly or not at all.

## 5. Positive registration

Two properties of the filing itself deserve registration as exemplars: (a) it was produced *by* the blind-verification program in execution — the verification machinery surfacing integrity findings about its own evidentiary substrate is exactly the self-examining texture certification requires; (b) "coverage complement, not conflict — the union is the full mission corpus" is the correct non-alarmist reading: neither corpus is wrong, the defect is in the citation plane, and the repair is attestation rather than corpus surgery. Precision about where the defect lives is what makes the repair cheap.

---

**Verdict**: violation-lite at the evidence plane — no verdict wrong, but verification citations are namespace-ambiguous and the corpus-of-record relationship is not self-interpreting in bytes. Repair: hash-prefix citation pairing (zero-cost, hash already computed) + in-bytes provenance headers. Certification binding: namespace attestation joins the evidence-admission checklist.
