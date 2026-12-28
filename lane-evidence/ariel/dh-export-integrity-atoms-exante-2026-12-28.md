# DH-X export-integrity atoms — EX ANTE, pinned to CTO directive-export-plane-integrity R1-R4

2026-12-28, ariel. The export-plane directive lands the construction spec for the
decorative-hash + silent-cap genus. These atoms pin verification shapes BEFORE repair
bytes exist — sharpening (not replacing) the standing DH-1..5 floors. Notable spec
texture absorbed: the directive chooses ABSENCE over verifiability for chain columns
on filtered exports (R2) — consistent with DH-2's logic that verification-impossible
content presented as verifiable is worse than absent. The atoms bind to that choice.

## In-band disclosure atoms (R1)

**DH-X1 metadata-line presence and shape**: capped export line 1 (before column
header) is `# export-meta: cap=<n> ordering=<col>_<dir> universe_count=<n>
filters=<json>`. Byte-negative: absence of the line, or the line present but
missing any of the four fields, FAILS — partial disclosure is the genus persisting
in miniature.

**DH-X2 universe-count derivation truthfulness (the honesty half)**: universe_count
must equal a direct org-scoped count query executed against the same filter state.
Mutation sensitivity: insert rows beyond the cap in scratch, re-export, the count
must track. A hard-coded, stale, or rows-length-derived count FAILS regardless of
how correct the disclosure format is — honest-looking copy derived dishonestly is
the repair-inversion trap (same shape as BU-G1-6).

**DH-X3 filter-echo exactness**: the filters json must reflect the filters ACTUALLY
APPLIED to the query, not merely the requested params. Probe: request with filter
combination, verify metadata filters match the where-clause state byte-for-byte in
semantic content. A parroted-but-unapplied filter (or applied-but-undisclosed one)
is fabrication of the disclosure itself — the meta-fabrication species.

## Chain-column honesty atoms (R2)

**DH-X4 chain-columns absent on filtered/capped exports**: byte-negative —
previous_chain_hash/chain_hash columns MUST NOT appear in any filtered or capped
export. Presence FAILS even if values are genuine, because verification-impossible
content in chain-verification costume is worse than absent (the original genus).

**DH-X5 drop documented in-band**: metadata line carries
`chain_columns=omitted-filtered-export` — the absence must itself be disclosed,
so a consumer doesn't read omission as corruption. Undocumented absence is
PARTIAL.

**DH-X6 positive control preserved**: an UNFILTERED UNCAPPED export (where such
a path exists) may keep chain columns — if the repair removes them universally,
the verifiability capability has been destroyed rather than disciplined. Verify
the positive path survives wherever the spec permits it. (If chunked-full-export
machinery later lands, DH-2's terminal atom — independent verification procedure
must exist and succeed — reactivates against it.)

## Surface-specific atoms (R3/R4)

**DH-X7 GL export disclosure**: general-ledger.csv first line discloses cap=5000,
ordering, universe count. Probe emphasis: period-completeness destruction —
export a period whose rows exceed cap, verify the metadata makes the truncation
visible in-band (previously invisible data loss for opening-balance continuity).

**DH-X8 legal PDF copy accuracy**: the PDF note must state the cap with correct
interpolation: "capped export (first 5000 rows by recency of <n>)" — verify <n>
is the true universe count, not a static string. Byte-negative: any residual
"complete export" claim without cap qualification FAILS — the misleading-copy
death is binary.

**DH-X9 artifact-hash coherence**: recordExportEvidence's hash-of-bytes-emitted
must hash the bytes INCLUDING the metadata line (the bytes as emitted). Probe:
recompute hash of export bytes independently, compare to recorded evidence hash.
Mismatch means the evidence plane and the artifact plane diverge — the decorative-
evidence genus reproducing at the evidence-record layer.

## Execution notes

- CSV-plane probes are HTTP-plane executable given session arrangement — no browser
  needed; the standing login erratum does not block these atoms if session
  machinery arranges. Byte-plane pre-verification of route code executes first
  regardless.
- The directive's verification standard (a)-(e) is the minimum; DH-X2/X3/X9 add
  the derivation-honesty halves the spec implies but doesn't enumerate.
