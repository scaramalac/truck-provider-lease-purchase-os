# Tip carry — `28a72e94c` (range `bcc1f0ec9..28a72e94c`, ~22 commits)

Rob / verification + V5-05. **Verdict: carries — infra/docs delta**;
Gate-C clean verdict stands. app/lib/tests untouched.

- **WS5 adjudications folded** (`ad6e1277c`): R5-1
  per-object retention commit semantics, R5-2
  terraform default-retention removal, R5-3
  checksum-header writes, ULID key decision.
- Residual R5-1a registered (`efb0bd306`):
  structural-to-procedural enforcement shift needs a
  detection control — honest remainder.
- Scan contention recurrence disclosed (`d2983ee4b`):
  1379s, anchor-reset ETIMEDOUT + ENOBUFS; spawn-lock
  littered DURING scan swept post-verify; sweep-at-
  start blind spot registered.
- Cert FINAL 19h.
- Delta 326.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
