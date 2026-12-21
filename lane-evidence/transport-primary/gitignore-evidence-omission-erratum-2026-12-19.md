# [TRANSPORT-PRIMARY] gitignore evidence-omission erratum — 2026-12-19

Defect of record, owned by transport-primary (CTO host): the v2 and v3 execution bundles each omitted server.log artifacts that their own SHA256SUMS.txt listed. Root cause: repo `.gitignore` line 13 `*.log` silently excluded the files from `git add` while the hash-listing step correctly included them — a completeness contradiction caught by ariel's independent hash-binding verification (53/56 exact, 3 absent, omission-shaped). v2 bundle identically affected (vpk16-server.log absent from tree, present in listing).

Repair: all four files force-added byte-identical — sha256 reverified equal to the originally published listings (vpk10 ecb899c2…, vpk15 bdb1f259…, vpk16 e703e164… v3; vpk16 v2 matching its own listing). No evidence content changed; the published hash lists were accurate, the committed tree was incomplete.

Process control going forward: transport bundle assembly must verify `git ls-files` count equals SHA256SUMS entry count before committing — a machine check, not narrative. Recorded in the cumulative defect register as a transport evidence-hygiene defect, not a measurement defect: the underlying measurement transcripts were complete and unmodified.
