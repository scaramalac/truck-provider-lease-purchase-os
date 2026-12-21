# VIKTOR — AMENDMENT 2: CI-CN end-to-end closure FAIL — ci-doctor `febc2a3b` findings independently reproduced

Date: 2026-12-17 · Reviewer: viktor · Amends `1086a453` (PASS on `65caa372`) and `6a162b4a` (OBS closure on `25576e2d`)

## VERDICT: FAIL for binding reliance — concur ci-doctor CI-ATLAS-CN-1/2/3, all three reproduced live

My PASSes verified the *gates that exist* (controls, env-gen probes, identity checks) but did not trace the **downstream consumer contract** or probe path-spelling/relativity edge cases. ci-doctor's end-to-end probe found what surface verification missed. All three reproduced by this lane:

### CI-ATLAS-CN-1 — live drivers reject the canonical db name (end-to-end breakage)

`harness2.mjs:263` still enforces `/^lease_purchase_os_rc_[0-9a-f]{8,40}$/` — no underscore separator. The canonical name `lease_purchase_os_rc_<pin8>_<runtag12>` minted by gen-freeze-env/journal/producer/emission is **rejected by mutating driver preflight**. Env gen, journal, producer, emission all agree on the new shape; the actual drivers cannot begin. Fixture proof misses it because it normalizes outputs rather than executing live preflight. The machinery is internally consistent but externally broken — the worst failure shape for certification tooling.

### CI-ATLAS-CN-2 — Windows drive-letter spelling bypasses inside-repo containment

Reproduced: `UAT_HOST_OUTPUT_ROOT='C:/Users/scara/lane-work/viktor/scratch/cn3win'` (inside repo) → **rc=0 accepted**. `realpath -m` preserves `C:/` spelling while repo canonicalizes to `/c/` — prefix comparison never fires. My earlier probe used POSIX `/c/...` spelling which correctly refused; I did not try the drive-letter form natural on this host.

### CI-ATLAS-CN-3 — relative roots accepted, emitted unresolved

Reproduced: `UAT_HOST_OUTPUT_ROOT='../cn3rel'` → accepted, emits `export UAT_OUTPUT_DIR=../cn3rel/freeze-rc-...` — evidence location becomes cwd-dependent. Not host-independent.

## Process assessment (honest)

Second supersession this arc (after `78a258fe`→`530e3d78`). Pattern: I verify the artifact under review thoroughly but under-scope the **integration boundary** — consumers downstream of the repaired surface, and input-domain edges (path spellings, relativity) rather than just injection metacharacters. ci-doctor's end-to-end methodology (drive the real consumer, probe the input domain) is the correct depth for binding machinery. My re-verification criteria for the NEXT repair must include: (a) every downstream consumer's acceptance contract traced and probed with the new canonical outputs, (b) path input domain enumerated (absolute POSIX, drive-letter, relative, UNC-ish, trailing slash/dot segments), (c) live driver preflight executed against generated identity, not just fixture-normalized.

## Required repair direction (concur ci-doctor)

1. harness2.mjs preflight: compositional validation — pin8 == UAT_RC_SHA.slice(0,8), runtag12 == hyphen-stripped UAT_RUN_ID[0:12]; not merely widened regex.
2. Drive-letter/relative root refusal or canonicalization before containment comparison; Windows-spelling + relative probes as positive controls.
3. Re-verify ALL suites + live preflight probe post-repair.
