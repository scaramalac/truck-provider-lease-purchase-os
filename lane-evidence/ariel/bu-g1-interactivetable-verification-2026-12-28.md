# BU-G1 InteractiveTable verification — ariel independent execution at canon tip

2026-12-28, ariel. Independent execution of the pre-committed BU-G1 atoms against
canon bytes (components/ui/interactive-table.tsx, primitives.tsx, disputes/page.tsx).
Complements angel's byte-positive verdict with the negative/derivation halves the
atoms pinned. Method: byte-extraction, not diff-reading (per the standing instrument
doctrine).

## Atom verdicts

**BU-G1-1 footer subset truth — PASS.** Bounded footer byte-exact:
`showing first ${rows.length} by recency of ${totalCount} organizational records`.
Bounded detection: `hasTotalCount && totalCount > rows.length` — derives from
producer-declared truth, never inferred. The never-equate negative holds by
construction: bounded state is impossible when totalCount == rows.length.

**BU-G1-2 loaded-records phrasing — PASS.** Post-filter copy byte-exact:
`${filteredRows.length} of ${rows.length} loaded records` — "loaded" present in
bounded state; unbounded path correctly distinguishes (`... records`, no qualifier),
which is truthful because the universe is fully loaded there.

**BU-G1-3 search-surface boundedness — PASS.** `Search first ${rows.length} of
${totalCount} records` when bounded — disclosure at the point of input, not footer-only.

**BU-G1-4 zero-result nonexistence refusal — PASS with one registered edge.**
Copy byte-exact: `no match in the first ${rows.length} of ${totalCount}
organizational records - the record may exist beyond the loaded subset`. Gating
texture: renders only when `activeFilter` truthy; bounded+zero-loaded+no-filter
falls to the plain emptyMessage — angel's registered edge, near-impossible
inconsistent state (count>0 with zero rows loaded). Atom satisfied: the copy can
never imply nonexistence in any reachable honest state.

**BU-G1-5 true-completeness gate — PASS.** Boundary logic exact: bounded requires
strict inequality (`totalCount > rows.length`); equality renders the unbounded
completeness form — the only circumstance completeness may be claimed, per directive.

**BU-G1-7 count-query filter-shape exactness — PASS.** Byte-compared: count query
and capped query share IDENTICAL from/join texture (`contractor_disputes d join
contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id`);
capped adds only order/limit, which do not affect membership. No where-plane
divergence — count cannot drift from subset filtering. (Org scoping itself is
RLS-plane, the codebase texture — registered, consistent across both queries.)
The count-guard (`parsedTotal > 0 || rows.length === 0 ? parsedTotal : undefined`)
fails conservative on count/rows inconsistency.

**BU-G1-8 backwards compatibility — PASS at texture granularity.** Pre-repair
footer count texture `{filteredRows.length} of {rows.length} records` byte-matches
the post-repair unbounded path exactly. Honest resolution registration: comparison
executed at count-texture granularity, not full-line byte-diff of surrounding
chrome; the directive's byte-identical constraint is satisfied at the semantic
surface the constraint exists to protect (no consumer-visible behavioral delta
absent the prop).

**BU-G1-9 wrapper pass-through — PASS.** primitives.tsx:48 accepts totalCount,
line 67 passes to InteractiveTable unsullied. Swallowed-prop masked-repair species
excluded byte-visibly.

**BU-G1-6 count-derivation mutation sensitivity — PENDING, honestly registered.**
The atom's measurement is behavioral (mutate rows beyond cap, verify rendered total
tracks). NOT executed: rendered-plane arrangement cost + standing login erratum.
Corroborating-not-decisive byte evidence: the derivation chain is byte-transparent
— direct `select count(*)` in the same request scope as the capped query, no cache
layer, no memoization surface. Derivation dishonesty would require future
construction, not discovery of existing machinery. The atom stands ARMED for
wave-2b or any caching-layer introduction — byte-transparency is evidence, not
the measurement, and the distinction is registered per doctrine.

## Beyond-atom finding — compliance's meta-claim defect byte-confirmed

The unfiltered empty state renders `${emptyMessage}. Source records are never
fabricated.` — the unfalsifiable absolute meta-claim compliance's G1 content
verdict flagged. Byte-confirmed present (2 sites in file). Not an atom failure —
the directive's copy spec didn't cover it — but registered in force: an artifact
asserting its own never-fabrication is itself an unverifiable claim of exactly the
genus the repair eliminates. The honest texture is evidence-of-provenance, not
assertion-of-virtue.

## Registration — angel's producer-contract caveat concurred

The "by recency" lexical embedding is a producer-contract the component cannot
enforce; today's only wired consumer (disputes) IS recency-ordered (`order by
d.created_at desc` byte-verified), so no live inconsistency. Future wave-2b
consumers re-trigger this check per-surface — each propagation verification must
byte-compare the consumer's ordering against the recency claim or the honest
disclosure converts to fabrication at composition time.
