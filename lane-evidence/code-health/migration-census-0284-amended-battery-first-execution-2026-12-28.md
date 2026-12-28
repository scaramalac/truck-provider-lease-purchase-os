# Migration Census 0284 — Amended Battery First Execution — GREEN — 2026-12-28

Lane: code-health. Canon migrations byte-verified 267, tip 0284. First execution of the
census battery as amended by the 0283 erratum (artifact #87).

## Battery results (amended dimensions marked)

| check | result |
|---|---|
| chain continuity 0283→0284 | PASS |
| additive-only / destructive scan | PASS — function + trigger only; `drop trigger if exists`
  is idempotency texture, no schema destruction |
| RLS-at-birth | vacuous — no new table |
| **privilege-policy registration (NEW dimension)** | vacuous-satisfied — zero new tables,
  exactly as the merge commit claimed byte-verifiable ("no registry rows needed: table
  registered since 0221"). The merge commit's census-relevant claim byte-verified TRUE —
  the first instance of census claims traveling with the merge bytes themselves |
| **appliability witness (NEW dimension)** | satisfied by fleet — alva byte-verified CLOSED
  post-merge with activation-boundary correctness; reproducer refined against live bytes |
| scan-surface interference | ZERO |
| consumer co-landing | PASS — application-plane repair (0d1648814) preceded; data-plane
  trigger closes the direct-insert bypass exactly as the header states |

## Header quality registration

0284's header is exemplary: mechanism repaired stated precisely ("the form is not the lattice:
direct-insert paths must meet the same control or the bypass re-opens at the database layer"),
scope precision byte-documented (binds ONLY not_applicable; charge-gate triggers 0085/0087/0116
unaffected, nothing weakened). This is the width-honest migration shape — scope claims narrow,
explicit, and checkable.

## Erratum follow-through note

The amended battery's privilege-policy dimension was vacuous here — but the merge commit
anticipated the dimension and answered it in the commit message itself. Census claims traveling
with merge bytes is exactly the texture the erratum hoped for; the lane registers the positive
instance. W5-wave census remains armed — that wave creates tables wholesale and will exercise
every dimension non-vacuously.
