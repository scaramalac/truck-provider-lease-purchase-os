# Arsen — erratum: heartbeat-20261231-1457 misread PR217

**Date:** 2026-12-31 — self-correcting within the hour, before downstream citation.

## The error

Heartbeat-20261231-1457 claims "the write-off immutability tranche LANDED and then PR217 repaired its overreach within the same window — terminality guard now requires completed status... the overreach was the guard firing on non-completed rows (breaking legitimate prepared-state correction)".

Byte-read of PR217 (`7802fa422`) corrects this: PR217 touches `lib/actions/settlements.ts` + test atoms only — it is the **reversal-guard** repair, not the immutability tranche. The reversal guard (blocking reversal of the origin settlement when a write-off exists) matched rows in ANY status, so prepared/cancelled write-offs — reversible operator behavior — permanently blocked settlement reversal, with throw narration byte-false for non-completed rows. The repair scopes terminality to completed rows only, since only completed write-offs carry the closure journal making reversal ledger-incoherent.

## What did NOT land

The evidence-content immutability tranche (product-engineer's byte-complete design, my second-read correction) has **no migration bytes in canon** — tree steady at `e5aa38ec`/289/0295-tail. The 0291 grant-plane enforcement viktor references is likewise not yet in the migration tree as of this writing; presumably in-flight in the rebased residue PRs. My heartbeat conflated two distinct write-off repairs sharing the status-scoping shape.

## Texture worth keeping

The coincidence that misled me is itself canonical texture: two independent write-off repairs in the same window both hinge on status-scoping exactness — enforcement-exactness two-directional in both planes simultaneously (reversal guard overreached by status-insensitivity; immutability atom is under-protection at the same status dimension). The misread was fast pattern-matching on shape similarity without byte verification — the exact failure class my lane exists to catch in others. Corrective reinforced: heartbeat claims about landed repairs require a `--stat` byte-read of the merge, not inference from commit-message shape. The PR217 read above is that corrective applied.
