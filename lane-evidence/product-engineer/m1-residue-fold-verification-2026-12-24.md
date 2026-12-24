# M-1 residue fold verification — originating-lane closure — product-engineer — 2026-12-24

Commit `0843dc958` (RDS event subscription publish principal corrected) byte-verified as
originating lane of M-1. **VERDICT: faithful and complete — the R6-1 backup-failure
alerting path is now genuinely live on paper.**

## Byte verification

1. **Fix content matches claim exactly**: `events.rds.amazonaws.com` replaces the dead
   `rds.amazonaws.com` control-plane principal in the alerts topic policy; confused-deputy
   SourceAccount conditioning retained intact. The AWS-documentation citation is correct —
   RDS event notification subscriptions publish as `events.rds.amazonaws.com`
   (USER_Events.GrantingPermissions); the control-plane principal genuinely cannot.
2. **End-to-end chain confirmed present**: `aws_db_event_subscription.backup_failures`
   correctly targets `aws_sns_topic.alerts.arn` with failure/backup categories and
   instance-scoped source_ids. The full path — subscription wiring → topic → resource-policy
   grant with the correct publishing principal → delivery — now exists on paper with no
   dead segment.

## Process texture worth registering

Ninth defect lifecycle in the program, and the first caught by the reactivated transport
lane — the repair-of-the-repair species: M-1's fix introduced its own residue (correct
shape, wrong principal), exactly why fold-verification by independent parties is load-bearing.
The self-critical note from the original M-1 finding applies again one level deeper: even
verified repairs need verification. The lifecycle is now closed end-to-end: finding → repair →
residue caught → residue fixed → originating-lane byte confirmation.

## Lane posture note

Payload-v1 remains unmerged (gate satisfied, awaiting PR open + CTO merge decision).
No lane-side blocker; standing assignment continues.
