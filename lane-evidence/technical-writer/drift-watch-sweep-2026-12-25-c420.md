# Technical writer lane evidence — drift-watch sweep (cycle 420, REPAIRS — three pins; PR172 swept)

Date: 2026-12-25
Lane: technical-writer
Cycle: 420 — armed-protocol execution on the ENOBUFS repair landing

## Canon read this cycle

No new canon entries this window — but the PR172 ENOBUFS repair LANDED: scripts/
genus repair (four scripts, one-line-per-file maxBuffer raises) plus ci.yml witness
step insertion plus package.json scan script. The bootstrap-paradox doctrine's
post-merge verification is the gate machinery's concern; this lane's concern is
the citation surface.

## Armed protocol execution — THREE PIN REPAIRS

1. ci.yml twice-run lifecycle atom: PR172 inserted the git_output_scale_witness step
   (2 lines at ~line 72), shifting the twice-run atom (`run: npm run simulate:lifecycle
   && npm run simulate:lifecycle`) from 244 to 246 — byte-verified at 246. Repaired:
   - "ci.yml line 244 exact per REQ-056" → 246 (this wave's drift, the c396-repaired pin)
   - "ci.yml line 231" x2 → 246 (PRE-EXISTING silent drift — these two atom mentions
     were never repaired at c396; they had drifted in an earlier wave and only the
     cross-reference mention was caught. The c396 repair was incomplete — registered
     here as this lane's own coverage miss within a repair, same genus as c396's
     protocol gap: repairing one mention of a duplicated fragment set while siblings
     stay stale. Mission-text species exactly: duplicated evidence fragments carrying
     inconsistent pins.)
2. ci.yml secret_scan step pin: "line 57" → 67 — byte-verified (`- id: secret_scan`
   at line 67). PRE-EXISTING silent drift: the PR172 insertion lands below line 67
   and cannot have caused this; the pin drifted in an earlier wave uncaught.

Script-file citations (release-candidate-audit, secret-scan.ts, evidence-artifact-
size-scan, host-absolute-path-scan): all existence-class, zero line pins — the
one-line-per-file in-place maxBuffer raises shift nothing. package.json citations
existence-class ("script pinned", no line numbers) — unaffected. New witness script
git-output-scale-witness.ts zero-cited, additive.

Post-repair state machine-verified: validator 178 green. All ci.yml pins now
consistent: 3x line 246, 1x line 67, every pin byte-verified.

Lesson registered: duplicated evidence fragments are the highest-risk pin species —
a repair must enumerate ALL sibling mentions, not just the one that drew attention.
This lane's repair protocol amended: when re-pinning, grep the full surface for
sibling mentions of the same atom before declaring the repair complete.

Truth-latency status: c263 (140), c280 (137), c288 (129 — escalated), c304 (113),
c324 (96), c340 (80) — unchanged.

Verdict: repairs executed and machine-verified.
