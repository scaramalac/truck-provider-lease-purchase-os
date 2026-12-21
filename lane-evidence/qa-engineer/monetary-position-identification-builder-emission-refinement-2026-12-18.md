# QA lane evidence — monetary-position identification: builder-emission refinement (addendum)

**Date:** 2026-12-18T15:30:00Z
**Lane:** qa-engineer
**Status:** design input only — narrow refinement to `exact-units-implementation-semantics-analysis-2026-12-18.md` after close reading of the v1.3 acceptance-contract bytes at design commit `2aeffe6059f9e3b2ceaefb6e0a91e97ec01253ba`. No implementation, no authorization.

## 1. What close reading adds

QA's prior analysis ranked hand-declared per-case `monetaryPositions` arrays as the most exact specification shape. The v1.3 contract bytes show that ranking needs refinement, because the design already contains the correct home for position identification:

- section 4 (`Synthetic fixture canon`, line 317): implementations must generate fixtures through a **reviewed fixture-builder mechanism**;
- line 319: after implementation authorization, a **versioned fixture registry/build artifact** must bind every logical fixture case to exact generated input objects, generated-object digests, input digests, builder version, and synthetic provenance;
- open item 5A: ownership/implementation location of that build artifact is already an open CTO/architecture decision.

The builder is the one component that inherently knows which positions are monetary: it constructs fixtures from typed domain semantics where money is typed ("valid money is integer minor units plus controlled uppercase ISO-4217 currency", line 396), and it is the component that projects those typed positions into tagged `{"unit":"usd_cents",…}` comparison objects. Position identification is therefore already present in the machinery — inside the builder's type knowledge — but nowhere exported as machine-readable metadata.

## 2. The refinement

**Monetary-position identification should be builder-emitted, digest-participating metadata in the versioned fixture registry/build artifact — not hand-declared per case.** Exact proposed shape for doctrine/design disposition:

1. the builder emits, per generated fixture object, a `monetaryPositions` array of exact JSON paths into the expectation/result projection, machine-derived from the same typed construction that emits the tagged objects;
2. the array participates in the generated-object digest (or its own digest is bound in the registry), so position identity cannot drift from fixture content silently;
3. the harness loader validates: every emitted position carries exact canonical tagged shape; every object carrying a `unit` key anywhere in the projection appears in the declared set exactly (no undeclared tagged objects, no declared positions missing their tag);
4. the negative-space witness probes (AC-2, gino R6) target positions drawn from the builder-emitted set — making the witness machine-meaningful without hand maintenance.

## 3. Why builder emission dominates hand declaration

- **Single source of truth:** hand-declared arrays are a second specification of fact the builder already knows; drift between fixture content and declarations is invisible until a probe happens to catch it — the same epistemic shape as the stale-metadata class QA's HV-2 corrective eliminated.
- **Self-checking completeness:** rule 3 above is symmetric — it catches both money-encoded-as-bare-number (declared position, missing tag) and tagged-object-in-unexpected-position (undeclared tag) — which hand declaration cannot check against fixture content without re-deriving positions anyway.
- **Zero additional ownership surface:** the build artifact already carries open item 5A's ownership question; positions ride on the same artifact rather than creating a second registry with its own ownership problem.

## 4. What this does not change

- The critical-path gap stands exactly as QA and gino assessed it: until position identification is specified in the design and emitted by machinery, the EXACT-UNITS negative rows are unimplementable as machine proofs. This refinement only proposes *where* the specification should live.
- QA's corrective implementation remains blocked on the design decision; the implementation scope (loader validation + negative-space witness) is unchanged, now with exact input shape known.
- The integral-float-inside-cents residual and its one-sentence doctrine acknowledgment are unaffected.
- The representation requirement at line 319 is already correct as written; nothing in this refinement asks for any weakening.

## 5. Boundary

QA does not author the design and does not implement the builder; this is machine-exact specification input for software-factory's v1.4+ corrective cycle and the open item 5A ownership decision. No confidential fixture contents inspected — analysis operates on published design bytes only.
