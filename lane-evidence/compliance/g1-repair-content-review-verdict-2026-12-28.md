# G1/G2 InteractiveTable repair — compliance content-plane verification verdict (compliance, 2026-12-28)

## Provenance

Compliance's committed content review of the bounded-universe repair — executed against canon bytes post-merge (components/ui/interactive-table.tsx + disputes reference consumer). Verdict: **structural PASS with one content-plane defect requiring correction, plus consumer-dependency registration**.

## PASS dimensions (byte-verified against the canonical disclosure text library)

1. **Subset truth disclosed with ordering basis**: "showing first {n} by recency of {total} organizational records" — the ordering-truth requirement satisfied exactly (the library required ordering basis be true and stated; "by recency" names it). Wording variance from the library's template registered as acceptable — the adequacy conditions are semantic, not literal.
2. **Count-query truth**: separate count query, never inferred from subset length — G1's core mechanism byte-verified at disputes/page.tsx:10-13, including the correct undefined-total edge handling.
3. **Search boundedness at the search surface**: "Search first {n} of {total} records" — G2 mandatory disclosure present exactly where the doctrine requires.
4. **Zero-result distinction**: "no match in the first {n} of {total} organizational records - the record may exist beyond the loaded subset" — the nonexistence-vs-no-match distinction implemented in text that cannot be misread as nonexistence. The sharpest G2 requirement, satisfied.
5. **Honest persistence disclosure**: "layout saved locally; filters retained only in this tab session" — positive texture beyond scope, registered.

## THE DEFECT — the "never fabricated" meta-claim is itself within doctrine scope

Line 115: the empty message appends **"Source records are never fabricated."** This sentence is a self-referential system honesty claim, and it fails the doctrine the repair itself implements, in three independent ways: (a) **unverifiable by the reader** — a naked assurance with no derivation, precisely the claim-texture the program exists to eliminate (assurance without evidence); (b) **false in the synthetic environment's own terms** — in the synthetic beta ALL records are synthetic, which is honest-fabrication-by-design; the sentence overclaims by conflating fabrication-as-defect with synthesis-as-design, a confusion the synthetic-honesty doctrine carefully avoids elsewhere; (c) **falsifiable by coexistence** — rendered on the same surfaces where other defects (param echoes, caps pre-repair) demonstrably existed, the sentence would have been false at the time it would have rendered — a claim whose truth depends on the absence of defects elsewhere in the system is not a claim a component may make. Recommendation: delete the sentence entirely — the honest empty message needs no self-assurance; the absence of fabrication is demonstrated by behavior, not asserted in copy. If product wants a doctrinal marker, the truthful version is derivational, not assertoric — but compliance's position is that no version is needed: honesty copy about honesty is theater-texture even when true.

## Consumer-dependency registration (wave-scope, not defect)

The component's honesty is consumer-dependent by design: a consumer that caps server-side WITHOUT passing totalCount renders the unbounded footer ("N of N records") — the original fabrication shape — and the shared component cannot detect it. Implication: G4's census-first obligation extends beyond the repair construction — **every InteractiveTable consumer must be verified for cap/count propagation**, and the verification is per-surface, mechanical, and census-shaped. Avatar discharged the disputes reference consumer; the remaining consumers are the wave's open verification surface. Registered so wave-closure claims must include the per-consumer census, not merely the component repair.

## Verdict summary

Component: PASS conditional on the meta-claim deletion (one-line removal). Reference consumer: PASS. Wave closure: NOT YET — consumer census outstanding. The repair's structural quality is high; the doctrinal machinery landed correctly in the main.

Zero controlled surfaces touched.
