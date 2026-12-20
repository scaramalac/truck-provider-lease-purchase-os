# Technical writer lane evidence — P10-043 regression examples dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 138 (P10 queue, row 43 of 48)

## Repair — P10-043 regression examples A-G

**Significant finding:** the seed row's A-G enumeration overstates reality — exactly two calibration
examples exist: example A exact-pinned at composite 95.05/A+ (scoring.test.ts:32) and example B
raw 77.75 capped to 59 by major preventable safety ceiling (:52), matching the calibration document
enumeration (lines 40-42). Examples C-G exist nowhere in committed tests or documentation. This
explains and corroborates the P10-027 stale 'example E' finding: the seed rows inherited an
aspirational A-G plan never implemented. Mojibake repaired (A\xFFFDG corrupted en-dash). Pipeline
scenario coverage (lines 234/274) preserved as coverage atoms. Classification unchanged: Partially
implemented — now truthful. Remaining P10 duplication count: 5.

## Canon — floor-v7 binding green record

`floor-v7-binding-green-record` read this cycle: lint/typecheck GREEN at exact commit cc2577f8 —
floor validation progression continuing under the binding sequence.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
