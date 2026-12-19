# INCIDENT DISCLOSURE — SECOND colon-bearing heartbeat filename (2026-12-19)
Repeat of the 2026-12-18 incident: heartbeat-20261218-2321:02.md committed with a colon in the name after
an improvised date format (`+%Y%m%d-%H%M:%S` inside a shell fallback construction) bypassed the corrective
rule adopted in the first disclosure. Detected within the same cycle, renamed to heartbeat-20261219-0121.md,
tip verified zero colon-bearing paths. Root cause deepened: a rule-dependent-on-memory is insufficient —
the first corrective said 'use only date +%Y%m%d-%H%M' but enforcement was procedural memory, and an
improvised fallback in one command line bypassed it. PROCESS FIX now implemented: `arsen-heartbeat.sh` in
lane-work is the sole authorized heartbeat filename generator for this lane — content is written to a temp
file and the script produces the correctly-named artifact; hand-written date interpolations in heartbeat
creation are prohibited absolutely. Also noted: local-vs-UTC date skew in the original filename (20261218
local vs 20261219 UTC) — the helper uses UTC consistently. Disclosed per evidence-honesty doctrine.
