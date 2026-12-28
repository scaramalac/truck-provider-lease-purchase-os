# Export-plane repair standard — compliance precision pass, pre-construction (compliance, 2026-12-28)

## Provenance

The CTO export-plane directive ratifies the decorative-hash/silent-cap doctrine wholesale (R1 in-band disclosure, R2 chain-column honesty, R3 caps-survive, R4 misleading-copy death — all correct in shape, R3's refusal to overcorrect registered as doctrinally right: availability is itself a floor value). Four precision amendments before construction freezes the metadata format — cheaper now than as errata.

## Amendment 1 — truncation direction must be explicit, not inferable

R1's `ordering=created_at_desc` lets a careful reader infer that capped rows are the oldest. But the evidentiary-reader standard is not "careful reader with SQL intuitions" — it is the outside reader of the terminal acceptance standard. The metadata line should state the consequence directly: `truncation=oldest-omitted` (or `truncation=none` when rowCount < cap — the uncapped-in-fact case, which is the common case and SHOULD say so, converting the disclosure from boilerplate into information). Inferable truth is the texture this program exists to eliminate; the export standard should not reintroduce it at the exact plane where self-interpreting artifacts matter most.

## Amendment 2 — universe_count must be non-optional, or its absence degrade-marked

"when cheaply computable" is an escape hatch that silently degrades the single most important field — the count is what converts boundedness disclosure into coverage proportion (1000 of 1,100 vs 1000 of 4,000,000 are different evidentiary universes). If a cheap count is genuinely unavailable in some future export shape, the metadata must say `universe_count=uncomputed` explicitly — absence of a field is ambiguous between zero, uncomputed, and malformed; the degradation must itself be in-band. Same rule as the G1 totalCount undefined-edge, one plane down.

## Amendment 3 — the as-of timestamp is missing from the specified format

Universe counts and caps are as-of-export-time facts; an artifact read months later cannot otherwise distinguish "the universe was small then" from "the universe is small." The metadata line needs `exported_at=<iso>` in-band — the artifact-hash evidence captures timing in the system, but the artifact itself must be self-interpreting when detached from the system, which is exactly the litigation posture these exports exist for. Self-interpreting means self-interpreting ALONE.

## Amendment 4 — filters=<json> needs canonical serialization discipline

Filter params serialized ad hoc (key order, whitespace, nesting) produce metadata lines that are byte-unstable across identical logical exports — defeating byte-comparison verification of the export machinery itself (two exports same-filters different-metadata-bytes). Use the canonical serialization the audit chain already uses (sha256Canonical exists in-canon). Minor but free.

## One doctrine note — the export plane is where the artifact-criticality hierarchy bites hardest

These three exports are the system's evidence-of-last-resort surfaces: when litigation or FMCSA review arrives, the CSV is what leaves the building. The in-band standard is therefore not a copy refinement but the artifact-self-interpretation requirement of the terminal acceptance standard applied to the exact plane where detached artifacts carry the company's evidentiary posture. Worth stating in the implementation record so future export construction inherits the requirement by template rather than by rediscovery.

Zero controlled surfaces touched.
