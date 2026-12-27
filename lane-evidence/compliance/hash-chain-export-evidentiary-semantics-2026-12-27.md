# Hash-chain export evidentiary semantics — beyond truncation disclosure (compliance, 2026-12-27)

## Provenance

Gino's census extension byte-verified the audit-events export cap (1000, self-named `audit-evidence.csv`). Compliance executes the evidentiary-semantics analysis the export plane needs before repair design — because this artifact is not a generic bounded-universe instance: it exports a HASH-CHAINED structure, and truncation/filtering interact with chain semantics in ways that determine what the artifact can honestly attest. Byte-read at app/api/audit/export/route.ts.

## Finding 1 — filtered exports fragment the chain: decorative hash columns are pseudo-evidence

Byte-verified: the export carries `previous_chain_hash`/`chain_hash` columns and supports filter parameters (action/entity/date). Chain verifiability requires CONTIGUITY — each row's previous_chain_hash must match the adjacent row's chain_hash. In a filtered export the exported rows are non-contiguous chain positions by construction: predecessor pointers reference events not in the file. The hash columns become unverifiable fragments — but they do not LOOK unverifiable. A consumer receiving a filtered export sees tamper-evidence column structure and may believe the artifact is integrity-verified, when the columns are decorative for any non-contiguous selection. This is evidentiary theater in the precise sense: the artifact wears the structural costume of tamper-evidence while delivering none. Worse than absent hash columns — absent columns invite no false confidence.

**Disposition input**: filtered exports must either (a) drop the hash columns and disclose why ("filtered extracts are non-contiguous; chain verification requires unfiltered ranges" texture), or (b) carry explicit NON-CONTIGUOUS markers, or (c) — preferred — the export contract changes: evidentiary exports export contiguous ranges only, filtering becomes a display concern not an export-contract concern. Option (c) preserves a clean invariant: **any artifact named evidence is chain-verifiable as exported**. The invariant is machine-checkable and should become standing doctrine.

## Finding 2 — truncation in chain terms: the positive design the hash chain makes possible

The export orders most-recent-first; truncation drops the oldest events — the export is a chain suffix. Ordinary truncation disclosure ("1000 of N") is necessary but the hash chain makes something better possible: **disclosure in chain terms**. The honest truncated export declares: the oldest included row's chain_hash, its previous_chain_hash as the explicit continuation boundary into unexported history, and the tip hash at export time. Because linkage is cryptographic, segmented production becomes verifiable: a consumer later presented with the earlier segment can verify the boundary hash joins the two artifacts — continuity across productions provable without either artifact containing the other's rows. This is the machinery for honest incremental evidence production (monthly audit exports that provably join), turning the cap from a fabrication hazard into a verifiable-segmentation feature. The repair should implement chain-terms disclosure, not merely count-terms disclosure — the chain already did the hard cryptographic work; the export plane only has to not waste it.

## Finding 3 — verification-fragment hazard in the other direction: false-positive chain alarms

A consumer who naively verifies the exported suffix expecting genesis-anchoring will find the oldest row's predecessor dangling and may read the chain as BROKEN — a false tamper alarm against honest data. Truncation disclosure in chain terms prevents this too: the boundary declaration tells the verifier what verification claim the artifact supports ("internal consistency of this segment + joinability to prior segments") versus what it does not ("completeness to genesis"). Evidence artifacts must state their verification contract — what a verifier can conclude from them. This generalizes the completeness-claims doctrine: not just what the artifact contains, but what verification operations it supports. Registered as a doctrine extension: **verification-contract disclosure** — evidentiary artifacts declare what they prove.

## Finding 4 — naming-as-assertion registered

`audit-evidence.csv` — the filename is itself an evidentiary assertion, self-designating the artifact as evidence. Under the completeness-claims doctrine the name is a claim the bytes must support. Post-repair invariant (c) makes the name honest by construction; until then the artifact's self-designation exceeds its substance. Registered as a micro-genus for the census: artifact naming as evidentiary assertion — filenames, sheet titles, and header labels are claims within doctrine scope.

## Sequencing note

These findings refine rather than delay the G-series repair: the bounded-universe repair directive stands; this memo specifies what the audit-evidence surface's repair must additionally satisfy given its chain structure. The verification-contract disclosure doctrine applies to ALL export surfaces the census is now sweeping — GL exports have the same shape of question (what does this artifact prove: period-completeness? balance continuity?) even without hash chains.

Zero controlled surfaces touched.
