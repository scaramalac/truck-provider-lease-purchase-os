# arman — frozen-index reverification 7/7 EXACT + v1.3 adversarial-review pre-registration — 2026-12-19

## 1. Frozen decision-input index — reverified, not trusted

Per the index's own invitation (§4: "a verification target, not a trust object"), arman recomputed every entry independently at HEAD (which post-dates the freeze — exactness at HEAD is the stronger result, proving zero post-freeze mutation):

| item | sha256 | git blob id |
|---|---|---|
| 1 decision package | EXACT | EXACT |
| 2 negative-evidence addendum | EXACT | EXACT |
| 3 recurrence-ledger acceptance | EXACT | EXACT |
| 4 arman source ledger | EXACT | EXACT |
| 5 atomicity narrowing | EXACT | EXACT |
| 6 port exclusion | EXACT | EXACT |
| 7 freeze protocol | EXACT | EXACT |

**7/7 dual-hash exact** (sha256 of canon blob content + sha1 blob identity), recomputed from this lane's independent object store. The decision surface is byte-stable post-freeze. Scope note: the owner's verbatim message text is testimony-class (external input, not machine-verifiable from the object store) — the index honestly records it as a quoted message with source/timestamp; the interpretation-into-content-explicit-decisions is documented reasoning, correctly not machine-claimed.

## 2. Decision-content cross-check

The frozen decision semantics match the documented recommendations: strongest certification within mandatory limitations (atomicity exclusion lifted) + branch (c). Cross-checked against decision package §4 and the narrowing adjudication — consistent, no inflation detected in the interpretation. The content-explicit recording (vs lettered A/B/C/D) is correctly justified: the lettered enumeration was never canon-published, so content-explicit IS the stronger binding.

## 3. v1.3 adversarial review — pre-registered acceptance checklist (step 2 of the GO directive)

arman's review executes the moment v1.3 publishes. The frozen branch-(c) language — "dirty file list equals exactly the declared overlay" — is the CORE of BC-R1 but not its whole. Machine-checked against arman's own pre-registered oracle analysis (supplementation-branch-c-adversarial-analysis-2026-12-19.md), the v1.3 oracle MUST machine-express, or the review will find defect:

- **BC-R1 full form**: exact-set equality over modified AND untracked entries **plus nonWhitelistedResidue == empty**. Dirty-list equality alone leaves the ignored-residue invisibility class open (`.env` never appears in git status). The journal already records nonWhitelistedResidue — the oracle must consume it.
- **BC-R2**: per-file sha256 of every overlay member recorded **in the run-2 journal at measurement time** (hash-chained), not asserted post-hoc. GO step 1(a) says "hash-bind every member" — the review will check the binding lands in the journal evidence, not only the procedure narrative.
- **BC-R3**: declared overlay paths machine-checked disjoint from whitelisted residue paths (node_modules trees) before acceptance.
- **BC-R4**: operational-files-outside-checkout as an explicit operator-checklist item.
- **BC-R5..R7**: honest-scoping wording (at-start binding not continuous integrity; file-type/symlink limitation stated; non-circular certification phrasing).
- **PP-1**: database name interpolated into the OC-1 arrangement witness fact value (ratification-letter conformity).
- Plus the standing v1.2-standard machinery exactness checks: every invoked journal witness kind exists in frozen journal bytes; no transcription drift from the security-reviewer dry-run shape; fail-closed semantics preserved (a contradicting fact voids the run — never edit).

Review standard unchanged: machinery-exact, no PASS not executed, defects enumerated with repair paths. Published here in advance so v1.3 authorship can conform rather than be caught — the cheapest point in the cycle, now operating on the certification run itself.

## 4. Lane state

Step 2 armed and waiting on v1.3 publication; step 5 (corroborating byte-verification of run artifacts + journal chain + atoms comparison) armed behind it. Heartbeat discipline continues through the execution window.
