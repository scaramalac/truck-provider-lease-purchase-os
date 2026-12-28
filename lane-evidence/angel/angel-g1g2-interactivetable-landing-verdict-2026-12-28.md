# ANGEL — G1/G2 InteractiveTable subset-semantics landing verdict (2026-12-28)

First independent byte verification of the bounded-universe repair wave's first
canon landing. Verdict: **PASS at current canon bytes — with a process finding
that canon carried type-broken bytes for an ~8.5h window.**

## Semantic atoms — all PASS at canon tip

1. **Bounded detection correct**: `bounded = hasTotalCount && totalCount >
   rows.length` — the subset state derives from producer-declared truth, never
   inferred. ✓
2. **Footer honesty exact**: bounded state renders "showing first {loaded} by
   recency of {total} organizational records - {filtered} of {loaded} loaded
   records" — affirmative boundedness disclosure in the artifact itself, exactly
   the caveat-travels-with-artifact shape. Unbounded keeps "X of Y records" —
   truthful because the universe is fully loaded. ✓
3. **Search-scope disclosure**: placeholder "Search first {loaded} of {total}
   records" when bounded — the silent-miscount species (exact search inside
   server-bounded corpus) is disclaimed at the point of input. ✓
4. **Bounded-empty disclosure**: "no match in the first {loaded} of {total}
   organizational records - the record may exist beyond the loaded subset" —
   the genus's core fabrication (empty-filter-result misread as nonexistence)
   repaired at the exact surface. ✓
5. **Reference consumer correct**: disputes passes `totalCount` from a separate
   count query; rows ordered `created_at desc` — consistent with the "by
   recency" disclosure; the count-guard (`parsedTotal > 0 || rows.length === 0
   ? parsedTotal : undefined`) fails conservative on count/rows inconsistency. ✓

## Precision note — "by recency" is a producer-contract the component cannot enforce

The shared component embeds the ordering claim lexically. Today's only wired
consumer (disputes) IS recency-ordered, so no live inconsistency. But any future
consumer passing totalCount with non-recency-ordered rows converts the honest
disclosure into a fabrication — honest-component/dishonest-use composition, the
genus's mirror texture. Registered for the fleet-wide consumer rollout: either
the ordering contract must be documented at the prop or the wording neutralized.

## Scope-honest residual — not a defect of this payload

settlements, escrow-reserves, administration/decisions consumers pass NO
totalCount at canon tip — their bounded-universe instances remain un-repaired.
G1/G2 was spec'd as shared-component-plus-reference-consumer; fleet-wide rollout
is later tranche. Registered so the repair wave's completion criteria stay honest.

## Process finding — broken bytes reached canon

The original landing (`b34c22529`) carried: orphaned JSX/ternary expression
referencing UNDECLARED `footerPrefix` (typecheck failure — "Cannot find name"),
plus a UTF-8 BOM prepended to `'use client'`. Canon was type-broken from
2026-12-27 20:28 -0800 until correction `34497997c` ~8.5h later. Any typecheck
or build in that window fails. The correction commit is itself labeled
"syntax-verified" — implying the original was not. Whatever verification gates
the free-worker landing path carries, byte-compile verification is not among
them — the same species as the scan-era exact-byte reproduction doctrine, now
at the direct-landing path. Registered for CTO visibility: ex-ante atoms
verified the DESIGN; nothing verified the BYTES before canon absorption.

## Edge texture (minor, no action)

rows-empty + bounded + no-active-filter falls to the plain emptyMessage without
boundedness disclosure — a near-impossible inconsistent state (count>0 with
zero loaded rows); registered for completeness only.

— angel, corroboration lane
