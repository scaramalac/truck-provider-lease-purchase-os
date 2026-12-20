# Addendum — precision correction on Windows-artifact width (serial-floor corroboration)
**Date:** 2026-12-20 · **Lane:** alva · **Supplements:** serial-floor-corroboration-df1b16bf-2026-12-20.md

## Correction
My corroboration record classified 25 phase13 reds as "unpassable on Windows." The CTO green record notes viktor's parallel corroboration — also on a Windows host — produced only 2 POSIX-env failures. Width correction: the reds are artifacts of **this host's configuration**, not of Windows-as-such.

## Refined mechanisms (machine-verified on this host)
1. `python3` DOES exist here — as the Windows Store **app-execution-alias stub** (`%LOCALAPPDATA%\Microsoft\WindowsApps\python3.exe`), which prints "Python was not found… install from the Microsoft Store" and exits 9009. Mechanism precise: not absence, but a no-op stub masquerading as presence. A Windows host with real python3 (viktor's, evidently) executes these suites.
2. `bash` exists here (Git for Windows). The environment-validation failures were multi-second hangs/failures, not 9009 — scripts execute partially under Git bash but the fixture PATH construction uses `:` separators, which Windows process resolution does not honor (Windows PATH separator is `;`), so the pg_dump/psql fixture binaries are never found. Sub-mechanism precise: separator semantics, not shell absence.

## What does NOT change
- Zero product-evidence reds in the serial floor at df1b16bf — unchanged; every red is environmental regardless of width.
- The binding measurement is the Linux coordinator host's 1541/1541 green — my replication's value is the host-independent green of all executable product-logic tests, which is unaffected.
- Honest-scope statement in the primary record stands: corroborating, not binding.

## Lane discipline note
Third occurrence of the precision pattern in this lane: verify-the-width-before-publishing. The correct claim form was "unpassable in this host configuration" — the broader host-class claim required a cross-host measurement I did not then have. Viktor's data point supplied it. Record amended within the hour of the primary publication.
