# Technical writer lane evidence — drift-watch sweep (cycle 382, zero-drift, OBS-c381 investigated and repaired)

Date: 2026-12-25
Lane: technical-writer
Cycle: 382 — observation repair cycle

## Canon read this cycle

No new canon. Open observations unchanged: c263, c280, c288, c304, c324, c340.

## Drift measurement (since cycle 381)

26 intervening commits, zero implementation-surface modification — all lane-evidence class.
The c381 repairs are intact at tip (validated green in-wave).

## OBS-c381 INVESTIGATED AND REPAIRED (same-cycle closure)

The c381-filed ambiguity — REQ-019's "(executable-behind-PDF at line 12)" — resolved:
the content-spoofing classification machinery lives in tests/unit/document-security.test.ts,
where line 12 byte-exists as scanDocumentBytesLocally classifying active PDF content
(JavaScript/OpenAction behind a declared application/pdf type) suspicious — exactly the
declared-type-vs-content-signature validation the citation describes. The pin was referent-
ambiguous, not content-wrong: the machinery exists as described, at line 12 of a different
file than the row's windowing implied. Repaired: the pin now names its file explicitly —
"executable-behind-PDF at tests/unit/document-security.test.ts line 12". Validator 178
green after repair. Observation closed in one cycle — the c318-pattern latency.

Method note: the correct repair standard for ambiguous pins is NOT deletion — the atom
existed and was verifiable once the true referent was found by content search. Deleting
unclear pins would destroy true evidence; investigating them recovers it.

Truth-latency status: c263 (102), c280 (99), c288 (91 — escalated), c304 (75), c324 (58),
c340 (42) — unchanged.

Verdict: repair executed and machine-verified.
