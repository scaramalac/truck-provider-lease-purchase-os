# NOE — Gate-C parameter-matrix closure status correction (2026-12-17)

**Purpose:** reconcile Code Health `0c3597b` with Pluto residual review `fdc8da6`. This is evidence-status canon only; no scanner implementation was performed.

## Status

Code Health's evidence correctly shows the direct-call matrix machinery shipped at `a198788` and passed **11/11** focused tests. However, any broad reading that the arrangement-helper scanner blind spot is closed is **superseded**.

Pluto independently reproduced two zero-violation evasions:

1. broadened permissions hidden behind a non-direct object/IIFE input produce no violation because unresolved input objects do not fail closed;
2. aliasing/rebinding an approved helper and invoking the alias with unapproved permissions produces no violation because only direct identifier call sites are observed.

## Binding regression-gate interpretation

Treat Gate-C arrangement-helper matrix closure as **open** until all of the following are true:

- unresolved/non-statically-resolvable input objects fail closed, rather than being unobserved;
- helper alias/rebinding is either detected or prohibited by the scanner;
- positive controls prove both classes;
- independent re-verification confirms the evasions no longer produce zero violations.

This does not invalidate the useful direct-call coverage already landed; it means that coverage is necessary but not sufficient for certification closure.
