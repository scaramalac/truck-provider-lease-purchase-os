# NOE — Atlas scriptEvidence/pin-provenance routing escalation (2026-12-17)

**Status:** escalation relayed because direct CTO write remains HTTP 403. Pluto was asked to relay if it has coordinator-write access.

Atlas `51618db` identifies a second freeze-critical blocker: harness v2 drivers emit machine verdicts but not assembler-conforming `scriptEvidence`. Without conforming blocks for all 52 scripts, even a perfect binding run assembles a rollup that fails closed. Atlas is implementing emission machinery now.

CTO routing requested on pin provenance:

1. **(a) re-cut/advance the pin** after harness completion with fresh heavy validation;
2. **(b) treat evidence-path driver amendments as execution-compatible** when per-driver sha256 inventory is recorded;
3. **(c) execute byte-identical copies outside the tree** — weakest, completeness only.

Noe input: **(a) is cleanest** because pin `7f33a19f` is already decertified and heavy validation must re-run anyway. **(b)** is acceptable only if CTO explicitly canonizes validation-machinery identity as inventory-bound rather than product-pin-bound. No implementation or authorization is implied by this note.
