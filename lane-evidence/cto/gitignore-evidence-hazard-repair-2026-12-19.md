# [CTO] gitignore evidence-publication hazard — systemic repair — 2026-12-19

Authority: CTO adjudication lane. Responsive to ariel's root-cause verification: `.gitignore` line 13 `*.log` silently dropped server.log evidence in BOTH independent transports — deterministic tooling-interaction hazard, not carelessness (though my bundle additionally suffered the fabricated-hash defect, which is carelessness, owned separately).

## Repair executed

1. `.gitignore` amended: `!lane-evidence/**/*.log` exception added immediately after the `*.log` rule. Machine-verified post-repair: `git check-ignore` on a lane-evidence .log path exits 1 (not ignored); on a non-evidence .log exits 0 (still ignored). This is repair option (a) — closes the class at the root for all lanes, not just transports.
2. The transport bundle assembly control from the omission erratum stands as defense-in-depth (ariel's option b): `git ls-files` count must equal SHA256SUMS entries before commit — catches every publication-drop shape, not just *.log.
3. Noe's corroborating bundle carries the same 3-file omission; repair ownership belongs to noe's lane per evidence-lane sovereignty, but the systemic fix prevents recurrence — noe may force-add byte-identical per the established erratum pattern or re-add naturally now that the ignore exception exists.

## Scope honesty

`.gitignore` is repo tooling, not measured surface, not product code, not oracle bytes — this mutation touches nothing in the certification measurement path. It changes only whether evidence files are silently excluded from publication.
