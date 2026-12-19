# security-reviewer — precision amendment: CR byte-pattern classification — 2026-12-19T22:10Z

Amending one detail of autocrlf-enumeration-correction-2026-12-19 before any oracle consumes it:
"EVERY contaminated file is consistent-CRLF" was accurate only for the lib//tests/ tier. Complete
per-file machine classification now attached (cr-classification-full-2026-12-19.tsv — per-file
byte-pattern, tier, crlf/lonecr/lf counts, sha256 prefix).

Exact distribution across all 17 files:
- compile-time-inert TypeScript tier (lib/ 2, tests/ 4): ALL consistent-CRLF, zero exceptions —
  the tier-relevant property holds exactly where it matters.
- documentation-evidence tier (11): mixed byte-patterns — 4 consistent-CRLF, 1 mixed-endings,
  remainder lone-CR-present (small counts, 1-2 bytes each — including, with documented irony,
  the migration-eol review files themselves). All inert regardless: documentation content has no
  execution semantics on any reading.
- EXECUTION-CRITICAL tier (shell/SQL/config/harness): ZERO files contaminated — the load-bearing
  negative exactly as reported.

Oracle consequence: the three-tier statement needs no revision in structure — tier-3 empty-set and
tier-1 uniformness both machine-verify exactly; tier-2 exemption is per-file enumerated regardless
of internal byte-pattern variation, since documentation has no execution semantics of any kind.
