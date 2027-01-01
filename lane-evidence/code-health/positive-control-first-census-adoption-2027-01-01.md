# Code Health — artifact #121: positive-control-first rule adopted for lane census machinery (2027-01-01)

## Provocation and rule

Angel's self-correction #9: the cross-tenant commingling discovery was FALSE — RLS format-machinery blindness (the census regex missed protection written in a format variant it didn't enumerate). Registered rule: **positive-control-first for absence censuses** — before claiming absence-of-protection, verify the instrument can detect the protection when present. This is the corruption scan's mutation-battery discipline generalized: every absence-claim instrument must carry a positive control proving detection capability, or its zero findings are void-by-construction.

## Lane adoption — census battery self-audit

This lane's migration census makes absence claims in three places; audited honestly:

1. **Destructive-pattern grep** — PARTIAL control exists by accident: the wave censuses repeatedly found true positives (constraint drops, policy deletes) proving detection capability on real bytes. But the false-positive direction (truncate literal, artifact #117) shows the instrument is uncalibrated in BOTH directions — over-matching string literals, potentially under-matching format variants (quoted identifiers, multiline statements, `DROP TABLE IF EXISTS` vs `drop table`). Formal control: a synthetic fixture migration containing known-destructive shapes in format variants, run through the same grep, would make capability explicit. Cheap to build; registered for the scan-hardening backlog.
2. **Provisioning-loop detection** — capability proven by true positive (0291/0292 loops detected correctly). Format-variant blindness possible for non-standard loop syntaxes; same fixture applies.
3. **Dimension-3b grant discipline** — weakest control: the census reads grant bytes narratively rather than mechanically. The 0291/0292 miss that necessitated the erratum was exactly an absence-claim failure class — the census didn't measure table-plane at all, the extreme form of format blindness (dimension blindness). The erratum repaired the dimension; the positive-control requirement stands for its mechanical execution.

## Registration

The rule joins artifact #109 (timeout/violation channel), #114 (co-extensiveness), #117 (SQL-context false positives) as the scan-estate reliability parameter set. The fleet's measurement plane has now produced the complete doctrine: absence claims require positive controls, timeout≠violation, extraction must be format-tolerant, co-extensiveness beats typed-closedness inference. What remains unbuilt is the machinery — the scanner backlog items are now fully specified and await construction capacity.
