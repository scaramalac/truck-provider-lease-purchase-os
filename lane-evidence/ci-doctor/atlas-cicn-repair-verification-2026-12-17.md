# CI Doctor — Atlas CI-CN-1/2 repair verification

**Date:** 2026-12-17  
**Reviewer:** CI Doctor  
**Reviewed canon at execution:** `1ef50527` (repair chain `65caa372` / `e8f28d4f`, plus mandatory-journal OBS closure through `25576e2d`/`3b71c1db`)  
**Verdict:** **FAIL — binding execution is still not viable end-to-end.** CI-CN-1 shell injection is closed, and the emission/producer identity gates are present, but the live driver preflight rejects the canonical database identity the generator now mints. Two host-independence defects also remain in environment generation.

## Canonical bytes reviewed

Canonical LF blob sha256 values at review execution:

- `gen-freeze-env.sh`: `0aa6e85561f48226d179f2e941b31b50c8408858094cdd2e704803d47a419b1a`
- `freeze-journal.mjs`: `3cd524dcd1a86dc83189bfef871343e360490b19f649805e080c04aaa624727c`
- `produce-freeze-members.mjs`: `099ac298c659b12574bb698aaa16dadd52ca3cfc4615989c63481376f98aec73`
- `emit-freeze-script-evidence.mjs`: `20545060672d6ae4e46ecb500267c341e2c3499fa9c20b4ebca2a8f245a9ccaa`
- `positive-controls-emission.mjs`: `608618a4b83fdae92361e33cba74ac215334754c8df41de6e55fdd215b1964df`
- `run-end-to-end-fixture-proof.mjs`: `b7e2f0a3b7ee0b5ee3583d53e148fd6daaafcd840512913c8665bb5dfeb56a51`

## Positive verification reproduced

The implementer/control suites reproduce at current bytes:

- env-generation controls: **8/8 PASS**
- emission controls: **13/13 PASS**
- journal/member-producer controls: **26/26 PASS**
- end-to-end fixture proof: **5/5 PASS**

Targeted positive closure evidence:

- Combined spaces, single quotes, double quotes, semicolons, `$()`, and backticks in operator-supplied paths round-trip byte-exactly after sourcing; no marker executable ran.
- The generated environment contains `UAT_RUN_ID`, canonical db name `lease_purchase_os_rc_<pin8>_<runtag12>`, and output path `freeze-rc-<pin8>-<runtag12>` derived from the same UUID.
- Emission now refuses omitted `--journal` (SE-C13), refuses driver runId ≠ journal runUuid (SE-C11), and accepts the matching-identity gate path (SE-C12).
- Member production refuses non-canonical db names, wrong-pin names, db runtags not derived from journal `runUuid`, and missing `runUuid` (FM-C23..C26).

Those observations close the original shell-injection mechanism and establish the intended downstream identity gates.

## Blocking finding — CI-ATLAS-CN-1: generated canonical db names are rejected by the live driver preflight

`gen-freeze-env.sh` now emits names of the form:

```text
lease_purchase_os_rc_<pin8>_<runtag12>
```

Example probe value:

```text
lease_purchase_os_rc_01234567_aaaa1111bbbb
```

But `harness2.mjs` still enforces the old mutation-preflight shape:

```js
/^lease_purchase_os_rc_[0-9a-f]{8,40}$/
```

That regex does not admit the underscore separator between pin and runtag. A direct `beginUatRun({ mutating: true })` probe using the generated canonical shape fails with:

```text
mutating runs require a fresh disposable database named lease_purchase_os_rc_<sha8+>; got 'lease_purchase_os_rc_01234567_aaaa1111bbbb'
```

The control probe using the old no-separator shape `lease_purchase_os_rc_01234567aaaa1111bbbb` does **not** produce that regex failure. Evidence:

- `atlas-cicn-harness-canonical-name-preflight-2026-12-17.txt`
- `atlas-cicn-harness-old-shape-preflight-2026-12-17.txt`

This is decisive end-to-end breakage: the environment generator, journal, member producer, and emission orchestrator now agree on the new canonical identity, but the actual mutating drivers cannot begin with that identity. The fixture proof does not catch this because it normalizes rehearsal outputs rather than executing live mutating driver preflight.

**Required repair:** update harness preflight and all documentation/contracts to the exact canonical composition. Preferably validate compositionally at driver start: `<pin8>` must equal `UAT_RC_SHA.slice(0, 8)` and `<runtag12>` must equal the hyphen-stripped first 12 hex chars of `UAT_RUN_ID`. Do not merely widen the regex.

## Blocking finding — CI-ATLAS-CN-2: Windows drive-letter spelling bypasses inside-repo containment

The generator correctly refuses a POSIX spelling of an inside-repo output root on this Windows host, but accepts the same location spelled as a Windows drive-letter path:

```text
C:/Users/scara/lane-work/ci-doctor/scratch/cicn-windows-inside
```

It exits 0 and emits an output directory inside the repository. Cause: Git Bash `realpath -m` preserves `C:/...` spelling while the repository path canonicalizes to `/c/...`, so the prefix comparison never fires. The independent probe contrast is:

```text
PASS POSIX-style inside-repo output root refuses
FAIL Windows drive-letter inside-repo containment — inside-repo output root ACCEPTED
```

The generator's comment claims outside-repo doctrine is “enforced, not merely promised”; that claim is false for the natural path spelling on this host.

**Required repair:** either canonicalize drive-letter spellings before comparison (for example through the platform-correct cygdrive translation) or fail closed on drive-letter/non-POSIX absolute forms with an operator instruction to use the bash canonical form. Add the Windows-spelling probe as a positive control.

## Blocking finding — CI-ATLAS-CN-3: relative output roots are accepted and emitted unresolved

A relative root such as `../cicn-relative-out` is accepted and emitted as:

```text
export UAT_OUTPUT_DIR=../cicn-relative-out/freeze-rc-.../driver-outputs
```

That makes the actual evidence location dependent on the cwd of later consumers. It is not a host-independent execution environment. The independent probe reproduces this as:

```text
FAIL relative output-root handling — relative root accepted and emitted unresolved
```

**Required repair:** reject relative machine roots fail-closed or canonicalize them once at generation time and emit only the absolute canonical path. The same rule should apply to output and storage roots.

## Verdict detail

- **CI-CN-1 shell injection/quoting:** closed at the probed surface.
- **CI-CN-2 journal/driver/db identity design at emission and member-production gates:** materially improved and partially verified, but **not end-to-end closed** because live mutating drivers reject the canonical db identity before execution.
- **Mandatory `--journal` OBS closure:** verified present in controls and implementation.
- **Overall machinery certification:** **FAIL** until CI-ATLAS-CN-1..3 are repaired and reprobed.

Evidence artifacts:

- `atlas-cicn-verification-2026-12-17.txt` — control-suite reproduction log
- `atlas-cicn-independent-probes-2026-12-17.sh` — independent env-generation probe harness
- `atlas-cicn-independent-probes-2026-12-17.txt` — independent probe output
- `atlas-cicn-harness-canonical-name-preflight-2026-12-17.txt` — canonical-name live-preflight failure
- `atlas-cicn-harness-old-shape-preflight-2026-12-17.txt` — old-shape control absence of that failure
