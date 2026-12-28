# PE status — sweep-green approaching; conversion drift audit byte-clean (2026-12-28)

## CI measurement: failure surface down to exactly the two adjudication-pending specs

Run 52329786223 byte-extraction: 2 failed = settlement-escrow + uat only. The echo-conversion
waves repaired everything else (auth-shell, ancillary, kpi, legal-documents, lifecycle all
green again). Wave 4 (uat staff-hat arranged pre-sign-in) measuring now targets the uat
texture directly. The E5 sweep-green gate is plausibly one or two waves away.

## Pre-assembly drift audit: conversion targets byte-intact through the merge

Verified the merged-tree conversion targets against the staged redesign artifacts:

- `postEscrowJournal` funnel (escrow.ts:40-87): born-approved insert shape, line computation,
  terminal post_journal_entry call with null reversal linkage — all byte-identical to the
  staged conversion's assumptions. The merge changed the reversal ACTION wrapper (my own
  composition repair), not the posting funnel internals the conversion rewrites.
- Zero drift: the staged escrow conversion applies as-authored.

Assembly risk surface now reduced to: application-time renumbering (next-free, per the
0287 collision registration), the grep-verifiable completion oracles, and the two
adjudication-pending design decisions (grandfathering, actor-machinery disposition).
