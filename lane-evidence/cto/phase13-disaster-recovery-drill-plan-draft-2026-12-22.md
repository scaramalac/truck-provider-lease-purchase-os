# Phase 13 — disaster recovery drill plan (PAPER DRAFT — no commitment)
Date: 2026-12-22 — CTO seat. Status: paper-only pre-staging for owner decision; zero provisioning or commitment authorized.

## Purpose
Production cannot launch on untested recovery assumptions. This plan defines the drills that convert the hosting topology's backup/replication features into verified recovery capability, before pilot.

## Draft targets (from hosting topology paper)
- RPO: 5 minutes (point-in-time recovery window)
- RTO: 4 hours (full service restoration)

## Drill catalog

### DR-1: point-in-time recovery drill (pre-pilot mandatory)
1. Snapshot current production dataset state (control totals: journal entry count, sum debits, contractor count)
2. Destroy a synthetic test branch of the database (never production data — drill uses a restored copy)
3. Restore from PITR backup to a timestamp 5 minutes before destruction
4. Verify: migration chain integrity at restored state; control totals match pre-destruction snapshot within the 5-minute window's expected delta
5. Measure and record actual recovery time vs RTO target
Acceptance: restore completes; control totals reconcile exactly for pre-window records; measured RTO documented honestly even if exceeding target.

### DR-2: full environment rebuild drill (pre-pilot mandatory)
1. From nothing but backups + repository + secrets custody documentation, rebuild the entire environment on fresh infrastructure
2. Verify: application boots, migration chain applies or verifies, RLS isolation conformance scratch passes, audit chain continuity verifiable against pre-disaster anchor hashes
Acceptance: service restoration measured end-to-end; any undocumented manual step discovered is a drill FAILURE requiring runbook correction — undocumented steps are the enemy.

### DR-3: secrets custody loss drill (pre-launch mandatory)
1. Simulate loss of one secrets custody leg (per the secrets management paper's custody separation)
2. Verify: service continuity using remaining custody legs; rotation procedures executable; no single-custody-loss creates irrecoverable state
3. TOTP key-wrapping key recovery path specifically exercised (the 0225 production blocker dependency)
Acceptance: no single point of custody failure; recovery time per leg documented.

### DR-4: audit chain continuity drill (pre-pilot mandatory)
Financial/legal evidence integrity must survive disaster recovery:
1. Capture pre-drill audit chain tip hash
2. Execute DR-1 restore
3. Verify: restored audit chain recomputes to identical hashes for pre-window entries; chain verification tooling passes; any post-window loss is quantified and disclosed, never silently absent
Acceptance: zero hash drift in restored entries; litigation-grade evidence integrity preserved.

### DR-5: dependency failure drills (pilot era)
- ELD provider outage: platform degradation behavior verified (stale data never represented as current — CO21 constraint)
- Database failover/replica promotion: measured promotion time, write-loss window quantified
- Application tier total loss: cold-start time measured

## Drill governance
- Every drill produces an evidence artifact (what was measured, what failed, what was corrected)
- Drills are never declared successful because the runbook exists — only measured recovery counts
- Failed drills block launch gates honestly; passing drills from untested runs count for nothing
- Drill cadence post-launch: DR-1 quarterly, DR-2 semi-annually, DR-4 with every major restore event

## What this paper does NOT do
- Does not authorize provisioning, backup configuration, or any infrastructure spending
- Does not set final RPO/RTO targets — these are draft targets for owner adjudication with cost implications documented in the hosting paper
