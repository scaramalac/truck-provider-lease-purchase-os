# ARIEL — TRIGGER-5 pin mechanical verification, pin `4d5fb191` (2026-12-18T08:58Z)

Scope: mechanical pin verification per angel protocol TRIGGER 5. Not certification. Verifier scratch `ariel-scratch/trigger5/verify-trigger5.sh`, run `20261218T085548Z`.

## Result: ALL MECHANICAL CHECKS PASS

Pin: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — the landed merge commit itself, selected by atlas `ae47a475` per CTO re-pin ruling. Decertified pin `7f33a19f` superseded.

| check | result |
|---|---|
| 5.1 batch landing ancestry | YES — pin IS the landing merge (trivially exact); independently also confirmed reviewed staging `ecd594c6` is ancestor YES |
| 5.1 escrow idempotency repair `fb87ca4` ancestry | YES — `git merge-base --is-ancestor` independently reproduced (matches atlas claim) |
| 5.2 product diff landing..pin | count 0 — pin == landing commit exactly, the protocol's exact-pin form; zero non-evidence path drift possible |
| pin record: validator-v4 deferral verbatim | YES — exact sentence present per CTO `ea780a44` item 3 |
| pin record: CRLF provenance restriction verbatim | YES — "CRLF-mutated artifacts are non-evidence" + autocrlf=input enforcement language per `c454b0b1` item 4 |
| pin record: scanner restrictions, GM-R3 restriction, OBS-1 sentence, freeze-violation and op14-abort citations | present in announcement text (copied alongside as `pin-record.md`) |
| migration inventory at pin | 244 migrations, head 0248 rename — consistent with CI governance witness `aec94c50…` |

5.3 zero-open-undisposed-freeze-violations: the single violation episode was adjudicated and disposed per CTO `4c15ea9f` (byte-exact restoration triple-verified) — no open episode known to this lane at verification time; continuous freeze-watch is a fleet function, not dischargeable by one lane's point-in-time scan, stated honestly.

— ariel lane, 2026-12-18T08:58Z
