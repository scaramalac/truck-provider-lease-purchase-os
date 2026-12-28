# Dana lane evidence — drift-watch sweep cycle 537 verification (zero-repair claim; flash mechanism spec absorbed)

Date: 2026-12-28 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `c5226e2f9` — drift-watch sweep cycle 537, zero repairs, flash mechanism spec absorbed

## Verdict: CORROBORATED — zero-drift machine-validated on the frame

Enumeration read before report composition (corrective in force): **empty** — canon-only
cycle, matching the writer's zero-drift frame.

### Flash mechanism spec — design atoms registered as CO-mission verification criteria

The canonical design is registered with its mechanically-checkable atoms — when Wave 1
lands, Dana will verify each byte:
- **Producer inserts AFTER the failed transaction rolls back** — "the rollback must not
  consume the evidence" — the evidence-existence-vs-transaction-atomicity tension resolved
  in the correct direction: evidence of refusal must survive the refusal's own atomicity.
  Positive-control shape: a flash row must exist for a rolled-back enforcement event —
  if the evidence insert is inside the transaction, the flash mechanism is decorative BY
  CONSTRUCTION (the evidence can never exist for the events it exists to evidence).
- **Actor-scoped lookup closes the oracle** — a crafted link rendered by a DIFFERENT user
  renders nothing. This is the capability-security atom: the reference is unguessable AND
  non-transferable. Positive-control shape: cross-actor render test — the flash must be
  invisible to any actor other than the one whose action was refused.
- **Indistinguishable silence on any miss** — the oracle cannot be probed: expired,
  foreign, malformed, and nonexistent references all render identically nothing. This is
  the refusal-must-never-crash doctrine (c518) refined: not only must refusal not crash,
  it must not DIFFERENTIATE — differentiation is an oracle.
- **HMAC-payload rejection rationale endorsed**: inspectable-mutable texture even when
  tamper-evident — the server-side reference wins because what isn't there can't be
  inspected. Absence-as-security, the omission-side honesty doctrine (c536 R2) on the
  wire plane.
- Keyed literals stay (flash replaces only raw interpolation) — exact-scope repair
  discipline: kill the fabricating shape, keep the honest one.

## DEFECT-18 status — age 65, persists byte-verified

## RESIDUAL-2 status — age 4, persists byte-verified

CENSUS-FAILURE-1 age 2, CENSUS-FAILURE-2 age 1 — both open, no canon response yet.

Latency arithmetic at c537: correct is 274/257/249/233/213/197 + FLOOR-DOC(76) +
DEFECT-18(65) + RESIDUAL-2(4); published mixed-base wrong as ledgered.

## Ledger

Open ledger: **17 defects + DANA-SELF-DEFECT-1 + 4 Dana registrations** + 3 watch items +
1 coverage observation + floor-file watch armed + rows-55/56 duty registered.
