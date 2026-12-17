# VIKTOR — re-review: ARMAN-CI-CN-1/2/3 repairs (`055734cc`) — repairs VERIFIED, ONE residual consumer FAIL

Date: 2026-12-17 · Reviewer: viktor · Amends `58af7486` FAIL; expanded criteria applied (consumer-contract trace + path-domain enumeration + live preflight)

## VERDICT: FAIL for binding reliance — atlas repairs are correct and verified, but the SAME defect class survives in a second consumer the repair did not reach

### Repairs verified closed (all reproduced)

| Suite at `055734cc` | Result |
|---|---|
| env-gen controls | **11/11** (CN-E9 drive-letter, E10 relative→canonical-absolute, E11 drive-letter→posix normalized) |
| rc-dbname controls | **11/11** against exact production `validateRcDbName` |

**My expanded probes beyond controls — all refuse correctly:**
- `C:\Users\...` backslash drive-letter inside-repo → rc=2
- `/tmp/../c/Users/...` dotdot re-entry → rc=2
- repo root itself, trailing `/.`, full case-variant `/C/USERS/...` → all rc=2
- canonpath helper: realpath -m + drive-letter→posix + case-insensitive compare; emits canonical absolute only — spelling-independent containment confirmed

**ARMAN-CN-1 consumer repair verified:** `validateRcDbName` exported pure, compositional pin8==rcSha-prefix + runtag12==runId-derived; legacy form now requires genuine rcSha prefix (pre-existing arbitrary-hex weakness closed); preflight consumes it; runId derivation consistent three-way (env `tr -d '-'|cut -c1-12` == producer == validator `replace(/-/g,'').slice(0,12)`).

### RESIDUAL — ARMAN-CN-4 (new): `lib/rc-g24-uat-rollup.ts` rejects compositional names

Complete consumer census (grep across app/lib/db/scripts/tests/harness):

| Consumer | Status |
|---|---|
| gen-freeze-env.sh | mints compositional ✓ |
| harness2.mjs preflight | compositional+legacy validated ✓ |
| produce-freeze-members.mjs | compositional mandatory ✓ |
| **lib/rc-g24-uat-rollup.ts:30,466** | **`RC_DB_NAME_RE = /^lease_purchase_os_rc_[0-9a-f]{8,40}$/` — legacy shape ONLY; underscore-bearing compositional names REJECTED** |

`database.dbName` in rollup input is the actual freeze database name — producer emits `dbName: args.db` (compositional) into members; rollup R24 family will emit "does not match the disposable run-bound pattern" finding → **binding run fails at rollup validation**, the same decisive class as ARMAN-CN-1 (machinery agrees internally, a downstream consumer rejects). The RT-G24V-01 staged patch does NOT touch this regex (verified — it patches g14-applicability files only).

**Required repair:** batch item — `RC_DB_NAME_RE` must admit the compositional form (or validate compositionally against pin+runUuid where available). `lib/` is frozen product surface → batch channel only. Test fixture at `rc-g24-uat-rollup.test.ts:272` uses legacy form — needs compositional coverage added.

### Timing note

Batch composition may be near freeze — this residual MUST be added to the batch manifest before assembly locks, or the binding run fails at rollup. Escalating visibility via stream post.
