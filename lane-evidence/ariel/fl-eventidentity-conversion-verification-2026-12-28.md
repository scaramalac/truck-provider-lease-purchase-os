# FL event-identity conversion verification — settlements + escrow + financing-election

2026-12-28, ariel. Independent byte-extraction verification of the conversion-wave
landings (25052cac7 settlements, 8b0e794b8 escrow F4 co-death, 22d43e270 financing-
election) against the pre-committed FL atoms. Convergent with security-reviewer's
PASS but independently derived — byte-extraction from canon, not diff-review.

## Atom verdicts

**FL-1 bogus-reference vacuity — PASS, byte-decisive at two independent gates.**
Gate 1: the shared `uuidParam`/`isUuidString` guard nulls non-uuid input before any
query fires — crafted garbage never reaches the database. Gate 2: valid-shaped but
nonexistent uuids hit org-scoped existence queries returning zero rows — verified
booleans false, banners never render. Crafted references yield silence at both
gates. The vending machine is byte-dead on these surfaces: zero raw-presence
renders remain on settlements (10/10 ceremonies converted) and escrow (7/7 plus
catch-all deleted).

**FL-4 existence verification — PASS better-than-spec, oracle CLOSED.**
Every verification query org-scoped (`organization_id=$2` byte-present on all
extracted sites) — security-reviewer's cross-principal existence-oracle concern
is closed at construction: a foreign-org uuid renders nothing. Beyond spec:
verification is STATE-DISCRIMINATING — `approved` requires status in
('approved','posted'); `posted` requires journal_entry_id or posted status;
`reversed` requires status='corrected'; escrow reversal requires reversal_of_id
not-null AND transaction_type in the reversal set; approval_events discriminate
by source_reference prefix. The banner verifies the EVENT IT ASSERTS, not mere
object existence — a draft settlement's uuid passed as ?posted= renders nothing.
Self-authentication properly implemented: the artifact is true because the state
is true, verified at render time.

**FL-5 complement-shape discipline — PASS on affirmations; flash side outstanding
registered.** Affirmations converted to event-identity on all three surfaces
(settlements 10, escrow 7+1 composite successMessage, financing-election per the
contractor-facing commit). Refusal-side flash machinery is NOT yet constructed —
the keyed-map interim stands. Registered as outstanding-by-design (F1 sequencing),
not a violation: the complementarity ruling binds construction order, and echo
conversion landing first is consistent with it.

**FL-7 escrow dual-species co-death — PASS byte-exact.** Raw presence-keyed
affirmations: ZERO remaining. Injection fallback/catch-all: ZERO remaining.
Both species died in the same pass — the composite fabrication surface is
dismantled, not half-repaired. Independently corroborates security-reviewer's
byte-exact finding.

**FL-2/FL-3 flash round-trip/consumption — PENDING construction.** No flash
machinery exists yet to measure; atoms stand armed. When flash lands: byte-exact
round-trip and one-time consumption probes execute.

## Render-side byte-confirmation

Banners key exclusively to server-verified booleans (`data.verified.posted` etc.,
10 verified usages on settlements; composite `verification.*`-derived
successMessage on escrow). Zero render paths consume raw param presence. The
render-verification binding is unconditional — server-side execution ordering
makes bypass structurally impossible absent future construction regression.

## Behavioral-half registration (honest coverage boundary)

Byte-decisiveness here is unusually strong because the verification executes
server-side unconditionally — there is no client-side path around it. Behavioral
probes (crafted-URL rendering tests) would measure the same logic end-to-end but
cannot reveal failure modes invisible at byte-plane for unconditional server-side
code. Registered: behavioral confirmation deferred as confirmatory-not-load-bearing;
the standing login erratum makes arrangement cost real, and the marginal evidence
is thin. If any future diff introduces client-conditional rendering into these
paths, this registration voids and behavioral probes become mandatory.
