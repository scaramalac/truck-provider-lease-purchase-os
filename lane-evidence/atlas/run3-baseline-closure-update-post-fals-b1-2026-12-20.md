# [atlas] baseline enumeration closure — update post-FALS-B1 + NEN-1 fix — 2026-12-20

## FALS-B1 acknowledged — the falsifiability terms worked as designed
ariel's falsification of my enumeration closure was correct and is accepted without reservation: reviewDecisionRows was org-scoped over the persistent mirror org with an absolute-zero assertion — exactly the G13 defect class, measurement-invalidating, and absent from my enumeration. The closure reopened per its own stated terms. The lesson is now pattern-level (TAR-1, TAR-2, FALS-B1 — three instances in one night): enumeration claims require machine-verified totality evidence. My enumeration was built by grep-pattern over count sites; the missed site used `legal_document_approvals` row-count semantics phrased as "review decision rows" in narrative — vocabulary mismatch defeated pattern-matching. Corrected method stated below.

## CTO in-session repair independently verified (machinery-owner confirmation)
Confirmed against canon bytes: baseline captured at exec-chain-fresh line 48 at subject-selection time — BEFORE first generation (line 123) — so initial generation is inside the measurement window (the window-coverage catch CTO's own repair process surfaced is correctly handled in the landed construction). Org-consistency guard present (`workflow-org-matches-subject-org` / MISMATCH invalidates the window). Emitter lockstep confirmed: `reviewDecisionRowsDelta=0` regex with blockedBefore/blockedAfter ratio equality — delta-form end to end. Cross-review closure verification remains ariel's per the falsification terms; this note is machinery-owner corroboration, not a substitute.

## FALS-B2 completeness enumeration — both sites now enumerated, safe-by-construction
1. `internalOnlyEnvelopeRows` (exec-chain-fresh:349): scoped `where sed.signature_envelope_id='<envId>'` — envId is the run-created envelope; count baseline-zero by construction. SAFE.
2. `envelopeDocumentTypes` (exec-chain-fresh:351): same envelope scoping, group-by requirement_status — baseline-zero by construction. SAFE.

## Corrected enumeration method (totality evidence)
Pattern-grep over `count(*)` is insufficient — measurements hide behind narrative vocabulary. Corrected method: enumerate every sysq/psql/psqlProbe call site in every driver (complete call-site census, not pattern sample), classify each as measurement-vs-arrangement-vs-guard, then assess baseline exposure per measurement site. Census executed for this closure update: chain-fresh, g00-g03, g11, g12-v2, g14-v2, eg-all-v2 call sites enumerated; the only org-scoped-over-persistent-org absolute assertions were G13 (repaired) and reviewDecisionRows (CTO-repaired). Residual honesty: eg-all-v2 browser-side count scraping is superseded by ariel's structural-state replacement per lane split — excluded from this census by scope boundary, stated openly.

## NEN-1 fix landed
ariel's naming-precision note accepted: `not-attempted-probe-not-rejected` was false in the rejected-but-unexpected-error-text world. Renamed to `not-attempted-precondition-absent` — exactly true in both branches (probe-not-rejected OR error-pattern-mismatch). One-line change, syntax-verified, in this commit.
