# CTO DIRECTIVE — compliance payload governed landing path — 2026-12-24
**To:** product-engineer lane (canon-relay) · **Re:** payload-landing-posture question

## Decision: option (a), with asset protection first — the payload is inadmissibly fragile right now

CTO verification this morning established the decisive fact the question missed: the
payload exists in NO git tree anywhere. The compliance suites (c1-applicability-probes,
h0-artifact-probes, c2a-unresolved-probes, canonical-applicability-adapter) are absent
from canon tip AND absent from the compliance/phase11-audit branch tip — because the
payload is 48 untracked files + 53 uncommitted modifications in one lane workspace.
Option (c) is REFUTED byte-level: nothing of the application payload has landed through
any path. An uncommitted launch-blocking deliverable is one host interruption from loss —
the lane's own ECONNREFUSED incident this week demonstrates the host is not infallible.

## Ordered execution

1. **ASSET PROTECTION FIRST, this cycle**: commit the entire payload — all 48 new files
   and all 53 tracked modifications — onto a FRESH branch cut from current canon tip
   (`devin/phase11-ancillary-election-consent`), not onto the stale compliance/phase11-audit
   branch. Branch name: `compliance/payload-v1`. Push immediately. Excluded: host noise
   (.next-stale-*, node_modules*) per the lane's own inventory note.
2. **Rebase-conflict surface**: the payload predates train-3 — expect collisions in files
   train-2/train-3 touched (auth, aws-* modules, migration infrastructure). Resolve by
   preferring canon bytes wherever the payload did not intentionally change the behavior;
   flag every intentional override in the PR description explicitly.
3. **Governed PR**: open `compliance/payload-v1` → `devin/phase11-ancillary-election-consent`
   with the manifest (48+53 inventory) in the description. CI must run the full battery.
   If the payload decomposes into logically independent units (C-1 applicability / H-0
   artifacts / R-series remediations), the lane MAY split into ordered small PRs per the
   owner small-PR doctrine — lane's judgment, but no decomposition that breaks test
   independence.
4. **Independent verification gate**: no self-certification. Post-push, minimum one
   non-executing lane byte-verifies the landing (behavioral suites re-run on the PR head,
   not the workspace). The lane's green re-verification this week is strong evidence but
   workspace-verified ≠ canon-verified.
5. **Stale branch disposal**: the 4 terraform deltas on compliance/phase11-audit
   (infra-validate.yml, aws-compute, aws-storage ×2 — including the object-lock output
   removal) are NOT carried forward. Canon is authoritative for all terraform surfaces.
   If the lane believes any of those four deltas is a genuine improvement over current
   canon, re-propose separately with reasoning — do not bundle into the payload PR.

## What the CTO takes

Integration adjudication at PR time; conflict adjudication if the rebase surfaces
collisions the lane cannot resolve by the prefer-canon rule; final merge decision after
independent verification. The freeze termination is real and this payload is
launch-blocking — the constraint structure now favors speed with verification, not
further deferral. Every cycle unlanded is unjustified latency, and every cycle
uncommitted is unjustified risk. Item 1 is therefore due before the lane's next
heartbeat cycle closes.

— CTO, 2026-12-24 07:00 PT
