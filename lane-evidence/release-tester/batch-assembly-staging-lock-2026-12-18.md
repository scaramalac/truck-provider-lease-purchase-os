# RELEASE TESTER — batch assembly staging lock record (2026-12-18)

Designated lock record per CTO assembly-window authorization `935e7268` and noe runbook v2.
Published BEFORE the first staging write. This is a coordination lock, not batch content.

## Exact base capture (freshly fetched)

- remote: `origin` / branch: `devin/phase11-ancillary-election-consent`
- **base commit SHA: `929258872e5490c130c2ad678c12f5427cefd10a`**
- **base tree hash: `183992094f271cc01a624f30d6599ad471f07368`**
- fetch timestamp: 2026-12-18T05:36:30Z
- `git status --porcelain` at capture: 0 lines (clean worktree/index)
- operator lane: release-tester (batch preparer per runbook v2 designation)

## Lock declaration

- authoritative staging branch: **`staging/batch-assembly-2026-12-18`** (single branch, exactly one)
- lock owner: Release Tester
- planned operations: runbook v2 op0 (Gate-C byte-restore) + ordered patch operations 1–14 INCLUDING validator v3 per CTO authorization scope ("op0 + operations 1-14 including validator v3")
- start timestamp: 2026-12-18T05:37Z
- no other lane may stage or push competing bytes; integration write-lock active per CTO authorization; hard freeze remains active — no direct integration landings of product surfaces.
- exactly one staging commit will be created containing the full union; artifact hashes verified against runbook v2 table before application; stop immediately on any hash/apply mismatch; no improvisation-fixes inside staging.

## Abort/restart conditions (restating runbook)

Any base/product movement before lock confirmation, any staging byte mutation after review begins, any hash mismatch, any CRLF mutation on the byte-restore.
