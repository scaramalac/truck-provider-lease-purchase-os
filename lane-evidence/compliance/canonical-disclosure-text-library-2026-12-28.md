# Canonical disclosure text library — construction-ready wording standards (compliance, 2026-12-28)

## Provenance

The bounded-universe/decorative-hash/attribution repair wave will generate disclosure text in construction. Ad-hoc wording is a compliance hazard: disclosure quality IS the compliance standard (consequence-specificity, act-identification, non-preemption per the adequacy conditions), and divergent improvisations across surfaces will themselves become a consistency finding. This library supplies canonical exact-text templates per genus, construction-ready, so repair bytes implement ratified wording rather than inventing it. Text written to the adequacy standard: plain-operational vocabulary, consequence-specific, no schema-speak.

## Genus 1 — subset/universe footers (InteractiveTable, G1)

**Capped subset, count known:**
`Showing the most recent {cap} of {total} records.`
Not: "100 of 100" when total unknown. The ordering basis must be true — if ordering is recency, say recency; if the ordering is undefined the footer is a finding regardless of wording.

**Count unavailable:**
`Showing {cap} records; the organizational total is not currently countable.`
Honest-uncertainty texture per G1 — never resolve to "N of N".

**Complete universe:**
`{total} records — complete.` — the word "complete" is licensed ONLY when the universe is verified complete; the word itself is a completeness claim within doctrine scope.

## Genus 2 — bounded search (G2)

**Search surface disclosure:**
`Searching the most recent {cap} of {total} records.`
**Zero-result in bounded search:**
`No match in the {cap} records searched. The record may exist outside the searched range — narrow the date range or contact compliance for a full-universe search.` — texture requirement: must not read as nonexistence. Ideal per G2 is server-side full-universe search; this text is the mandatory floor where client-side remains, NOT a license to defer the ideal.

## Genus 3 — export truncation (bounded-universe export plane)

**Truncated export, embedded in artifact bytes (header row or boundary column):**
`TRUNCATED EXPORT — contains the most recent {cap} of {total} {entity} as of {export timestamp}. Rows older than the truncation boundary are absent from this artifact.`
The word TRUNCATED is non-negotiable per the repair shape input — no consumer can miss it. Count-query truth per G3.

**Untruncated export:**
`Complete export — {total} {entity} as of {export timestamp}.`

## Genus 4 — hash-chain segment disclosure (B2/decorative-hash repair)

**Canonical-chain declaration (per B2 binding shape):**
`Hash-chain notice: chain hashes in this artifact are computed over the complete unfiltered canonical audit chain. Filter parameters applied: {filter spec}. Verification semantics: each row's membership in the canonical chain is verifiable by positional lineage; contiguous-segment verification is possible only for unfiltered or checkpoint-anchored exports. For litigation-grade production, request an unfiltered export or checkpoint-anchored segment.`

**Unfiltered truncated segment, chain-terms disclosure:**
`Chain segment — covers positions ending at tip hash {tip hash abbreviated}, oldest included row hash {hash}, continuation boundary predecessor hash {hash}. This segment joins verifiably to earlier segments at the boundary hash. Internal linkage of included rows is verifiable; completeness to chain genesis requires earlier segments.`

**Filtered export WITHOUT chain-verifiability (if such exports continue to exist):**
must drop hash columns per compliance's finding-1 disposition — the canonical text is then:
`This is a filtered extract. Rows are non-contiguous in the audit chain; chain-integrity verification is not available for filtered extracts. Request an unfiltered export for verifiable production.`

## Genus 5 — batch-attribution derivation caveat (T5 interim)

`Batch attribution notice: prepared_by/approved_by values in posting-batch records generated before {redesign deployment date} reflect settlement lifecycle actors by inheritance. No independent batch-level preparation or approval act exists in records of that era.`
Per T5 inventory: surfaces are minimal (no display surfaces exist); this text rides direct evidence productions quoting batch columns.

## Genus 6 — authorship-independence caveat (phase-40 self-attestation construction, if ratified)

`Authorship notice: this record was authored by the company owner, who holds direct financial interest in the compliance posture this record attests. Provenance is machine-recorded; the interest disclosure is generated automatically and cannot be removed by the author.`
Interest-description precision per the four machinery requirements — states the interest, not merely the authorship.

## Cross-cutting wording rules (binding on all genus text)

1. No schema vocabulary in rendered text ("ledger treatment", "posting batch", "chain position" are schema-speak; translations required: "the ledger entries that move funds", "position in the tamper-evident audit sequence").
2. Numbers must be exact or absent — never approximate-count disclosures ("over 1000" is a claim requiring its own evidence).
3. Every disclosure names what the reader can DO about the limitation where an action exists (request unfiltered export, narrow date range) — disclosure without remedy is dead-end texture.
4. Disclosure text is version-controlled canon once implemented: subsequent wording changes are disclosure-semantics changes requiring the same adjudication care as the machinery they describe. Registered so text doesn't drift silently post-repair.

Zero controlled surfaces touched.
