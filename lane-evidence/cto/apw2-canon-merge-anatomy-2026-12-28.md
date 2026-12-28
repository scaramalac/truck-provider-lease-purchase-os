# AP-W2 ← canon forward-merge anatomy (CTO measurement, 2026-12-28)

Measured by trial merge of canon tip b81dc14f18 into ap-w2 tip ef058f427f03.
Result: exactly TWO conflicted files, both money-plane reversal error paths,
both the same genus: each side independently rewrote reversal error handling.

## The composition problem (not a mechanical merge)

- ap-w2 side: "R1 conversion repair" — catch blocks map enforcement message
  regexes to keyed refusal redirects (e.g. reversal-posting-requires-distinct-principal
  for separation-of-duties / lacks-ledger / only-approved-posting-batch).
- canon side: flash-transport conversion — redirectOnEnforcementError(error, path,
  {actorType, organizationId, userId}) writes the server-verified enforcement flash
  and redirects with ?flash=uuid; the success redirect follows the catch.

These are not alternatives: the keyed-refusal specificity and the server-verified
flash transport must compose. The correct shape requires adjudication input:
whether the specific keyed refusals become flash-message content (server-minted)
or remain literal keys beside the transport. Per the flash doctrine (param-echo
laundering dead; server-verified transport is the plane), the presumably-correct
composition is: keep redirectOnEnforcementError as the sole error pathway and
migrate the keyed literal 'reversal-posting-requires-distinct-principal' into
enforcement-notice content or a keyed pre-flash literal registered in the banner
map — never client-echoed interpolation.

## Files

1. lib/actions/settlements.ts — reversal action catch block (2 conflict hunks:
   comment/header region and catch/redirect tail).
2. lib/actions/escrow.ts — reversal action: canon rewrote as
   reversalId = await withDbContext(...) returning id; ap-w2 has the R1
   census-obligation discharge comment + catch with redirectOnEnforcementError
   (unawaited? verify) — requires same composition decision.

## Recommendation

This is the ap-w2 lane owner's integration call with both design contexts in
hand; CTO publishes the anatomy so the merge is a judgment execution rather
than a discovery process. Alternative if the lane stays dark: adjudicate the
composition shape here and execute directly — est. 1-2h careful work including
typecheck and at least one scratch validation of the reversal refusal path.
