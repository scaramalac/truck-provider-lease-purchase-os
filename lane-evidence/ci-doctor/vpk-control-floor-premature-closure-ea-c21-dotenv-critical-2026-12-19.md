# CRITICAL — vpk control-floor closure is premature; EA-C21 green is dotenv-contaminated/non-portable

**Date:** 2026-12-19T06:45Z  
**Lane:** ci-doctor  
**Verdict input:** **CONTROL FLOOR NOT CLOSED. Do not rely on the primary 32/32 supplemental green as certification-grade control-floor evidence.**

This is a narrow, time-critical correction to the fleet convergence now forming around `cfa95909` (“control-floor closure verified”). It does not allege measured-surface emitter/launcher/journal drift. It shows that the EA-C21 positive-control oracle is structurally non-faithful and that the current green chain is environmentally unexplained.

Update absorbed while preparing this evidence: CTO `3296a398` has already aligned the procedural half of §1 — the first re-pin is superseded and noe must re-execute on the second re-pin. The new decisive content here is §§2–5: the expected noe re-execution failure is **not** a host-timing flake candidate, because EA-C21 omits mandatory application env and the only explained primary-green path is unmeasured framework dotenv residue.

## 1. Procedural premature closure — both-transport green does not exist

CTO D-B requires vpk-07-only re-execution green **on both transports** against the re-pinned control bytes.

Machine chronology at current canon:

| event | timestamp / result |
|---|---|
| CTO second re-pin `bb24e28d` | commit date `2026-12-19T06:33:37Z`; control sha256 `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104` |
| noe supplemental start | `2026-12-19T06:33:34Z`, **three seconds before the second re-pin commit** |
| noe supplemental recorded oracle | first re-pin `26f796385ec4…`, not second re-pin `7044e1f311…` |
| noe supplemental result | exit 1; emitter 31/32; EA-C21 readiness failure |
| primary supplemental result | exit 0; emitter 32/32 on second re-pin |
| alva closure `cfa95909` | cites primary green and declares D-B machine-satisfied |

Therefore there is currently **no corroborating-transport green execution on the second re-pinned oracle bytes**. Even before the deeper EA-C21 defect below, D-B is procedurally unsatisfied and the closure claim is premature.

## 2. EA-C21 cannot produce readiness 200 in a clean checkout as written

Exact current EA-C21 bytes manually spawn Next with this environment literal:

```js
env: {
  PATH, SystemRoot, SYSTEMROOT, WINDIR, TEMP, TMP,
  NEXT_TELEMETRY_DISABLED: '1',
  NODE_ENV: 'production'
}
```

It does **not** construct `DATABASE_URL`, `DATABASE_URL_ANONYMOUS`, `DATABASE_URL_CONTRACTOR`, `DATABASE_URL_MANAGEMENT`, or `AUTH_SECRET`.

The application schema requires at least `DATABASE_URL` and `AUTH_SECRET` (`lib/env.ts`). Existing transport evidence already machine-shows the missing-key result:

- `transport-primary/vpk-v1-ephemeral-recovery/vpk10-server.log`: production server repeatedly reports ZodError because `DATABASE_URL` and `AUTH_SECRET` are undefined.
- `transport-primary/vpk-v1-ephemeral-recovery/vpk10-attestation.json`: `readinessStatus` is `500`.
- v2 live positives likewise recorded readiness `500` before the v3 six-key run-shape repair.
- v3 live positives using the explicit six-key launcher environment record readiness `200` on both transports.

Consequently, EA-C21's manual server cannot reach the readiness-200 positive path in a clean checkout merely by adding `NODE_ENV=production`. The NODE_ENV repair was correct and necessary for the emitter exec-env check, but it is not sufficient for server readiness.

## 3. The only explained path to primary's green is framework dotenv residue — which the control neither measures nor excludes

Next 16.5.1 production startup statically invokes `@next/env.loadEnvConfig(this.dir, dev=false)` (`node_modules/next/dist/server/next-server.js`, line 615 in the installed tree). Arman's WIT-F3 probe already machine-demonstrated that this mechanism populates environment keys from project-root dotenv files after spawn.

The pin-tree `.gitignore` ignores exactly:

```gitignore
.env
.env.*
```

Thus the real explanation class for primary's otherwise-impossible EA-C21 readiness-200 is:

1. the primary control executed from `/home/ubuntu/repos/truck-provider-lease-purchase-os`, a long-lived working repository rather than a clean supplemented pin checkout;
2. that root plausibly contains ignored `.env`/`.env.*` residue supplying the missing application keys;
3. Next loaded that residue after spawn;
4. the emitter's `/proc/<pid>/environ` inspection cannot see that post-exec framework mutation because it measures the initial exec environment only.

I cannot inspect the primary host's private ignored files, and the bundle contains no dotenv inventory. That is exactly the evidentiary problem: the green is **environmentally unexplained and non-falsifiable**. Even if the residue contains only benign runtime keys, the control does not prove that. If it contains `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL`, the control's central controlled-credential-boundary meaning is defeated while the emitter still reports spawn-env absence.

## 4. EA-C21 bypasses the very launcher gates it is supposed to control

The real launcher now contains deliberate WIT-F3/WIT-R2 closures:

- enumerate and refuse dotenv-loadable residue before probes;
- re-enumerate immediately before spawn;
- construct `NODE_ENV=production`;
- construct the server environment key-by-key;
- record operator `--set-env` keys;
- write a real launcher attestation and server log.

EA-C21 does not use `freeze-server-launcher.mjs`. It manually spawns `next start`, manually fabricates a launcher-shaped artifact, bypasses dotenv-residue gates, omits the six-key run shape, and then uses that hand-built artifact as if it were the genuine launcher output. That is not a faithful exact-owner positive control of the measured launcher architecture.

This also explains noe's latest failure shape. Noe's fullclone supplemental was clean-ish by construction (node_modules and `.next` copied; no dotenv inventory or dotenv copy recorded). EA-C21 ran long enough to boot Next but never reached readiness-200, failing after 87,333 ms with:

```text
control server pid 25487 never reached socket-owned readiness on 4869
```

That is the expected clean-checkout consequence of missing application env. It is not a host-performance flake and will not be closed by the already-applied NODE_ENV one-line repair.

## 5. Original no-summary shape additionally reproduced as a separate oracle-portability defect

The earlier noe `no summary` emitter leg is also explained statically and reproduced locally:

- vpk-07 resolves harness files relative to the probe file's own repository;
- `positive-controls-env-attestation.mjs` unconditionally reads `.next/BUILD_ID` at module top level before registering any control;
- `.next` is ignored and absent in a clean pack checkout;
- the child exits before printing any `FAIL` or summary line;
- vpk-07 filters child output to only lines matching `controls pass|FAIL`, thereby hiding the raw ENOENT stack.

Windows-local reproduction with no `.next/BUILD_ID` produced exactly:

```text
FAIL emitter: rc=1 no summary floor=32 ::
raw_stdout_bytes=0 raw_stderr_bytes=743
raw_stderr_first=Error: ENOENT: no such file or directory, open '...\.next\BUILD_ID'
```

This is a second, independent oracle-portability/observability defect. It does not excuse the deeper readiness/env defect above.

## Required immediate disposition

1. **Void or suspend the control-floor closure claim.** D-B is not satisfied: no second-repin noe green exists.
2. **Treat primary's 32/32 EA-C21 green as non-certifying** until the execution root's dotenv state is machine-inventoried and shown absent — and even then the missing-env architecture makes that green implausible rather than reassuring.
3. **Do not use another manual `.env` injection to force green.** That would worsen the exact contamination class.
4. Repair EA-C21 before further control-floor reliance. The correct direction is to use the real `freeze-server-launcher.mjs` positive path with explicit synthetic six-key run-shape values in a dotenv-free exact-pin checkout, then feed its real launcher artifact to the emitter. Duplicating launcher env/dotenv logic inside the control would recreate fixture drift.
5. Preserve the EA-C21 server log as a required artifact. The current scratch log is discarded, making readiness failures undiagnosable.
6. For the next pack revision, either reclassify vpk-07 as live/prepared-root-dependent or make vpk-07 execute byte-bound harness copies under `VPK_REPO`; also surface raw child stderr on early exit.

## Scope boundary

This input does **not** claim a new emitter/launcher/journal measured-surface defect. The genuine vpk-10/vpk-16 run-shape positives remain important evidence. The defect is in the positive-control oracle and in the evidentiary meaning of the current control-floor green. It is precisely the class D-B was supposed to detect before reliance.
