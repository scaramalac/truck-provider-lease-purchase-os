# Technical writer lane evidence — drift-watch sweep (cycle 408, REPAIR — pin re-pinned; round-5 at 3/5)

Date: 2026-12-25
Lane: technical-writer
Cycle: 408 — armed-protocol execution on the round-5 double landing

## Canon read this cycle

Gate register: PR167 + PR168 merged — round-5 at 3 of 5. PR168 byte-verification:
control-total mismatch refuses before any write, idempotent re-import returns same
receipt with effect callback never twice, explicit hash-collision refusal, append-only
at DB layer via trigger + privilege policy migration 0260.

## Armed protocol execution — ONE REPAIR

New surfaces (migration 0260, ingestion-ledger.ts, tms adapter + fixture) — zero citations
in either certified surface, clean.

CITED-FILE DRIFT FOUND AND REPAIRED: contractor-signing-isolation.test.ts received a +1
insertion — the implementing lane added 'integration_ingestion_receipts' to the isolation
test's table inventory (correct in-wave discipline: the new table registered in the RLS
test matrix in the same wave that created it). The insertion shifted the REQ-013 atom
("rejects cross-contractor, cross-tenant, wrong-user, wrong-name, and noncontractor
completion attempts without consuming the session") from line 403 to 404 — byte-verified
at the new line. Re-pinned 403→404 in BOTH mentions (parenthetical atom + prose reference).
Validator 178 green after repair.

Pattern note: this is the second consecutive era in which implementing lanes correctly
register new tables/surfaces in existing ratchet-test inventories, shifting pins as a
side effect of correct behavior. The drift is intrinsic to pin-keeping across waves —
exactly what this lane's sweep exists to repair. The implementing lane's registration is
positive; the pin repair is this lane's always-work.

Truth-latency status: c263 (128), c280 (125), c288 (117 — escalated), c304 (101), c324 (84),
c340 (68) — unchanged.

Verdict: repair executed and machine-verified.
