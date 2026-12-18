# Schema v3 SV3 namespace corrective — CTO-directed collision repair

**Date**: 2026-12-18
**Lane**: ci-doctor
**Status**: **unlanded evidence-only patch candidate**; active fifth ordered patch in the schema-v3 chain; requires fresh independent non-author review before any batch landing
**Patch**: `cigate-schema-v3-control-namespace-sv3-v1.patch`
**Patch sha256**: `44022647b952615c2893d4b9224aacd7e82ed25872b2110d86f8769126c39fdf`
**Patch bytes**: 11,395; LF-only (`0 CR`, `0 NUL`); 31 insertions, 31 deletions, one file

## CTO disposition implemented

CTO commit `ad9fce2619bd5ed6ea49824a8dc0f7c965a5b3de` (`lane-evidence/cto/control-id-collision-disposition-2026-12-18.md`) ruled:

1. the control-ID collision is **not run-2 blocking**;
2. the schema-v3 chain must not renumber into the same small integer space a third time;
3. at batch assembly, schema-v3 control IDs are namespaced by machinery family with prefix `SV3-`;
4. witness/machinery controls keep their existing family assignment;
5. ci-doctor owns the namespaced renumber and code-health verifies pairwise disjointness post-composition.

The control identifier grammar used by the harness and by code-health's published disjointness oracle is `<FAMILY>-C<number>`. This patch therefore places schema-v3 controls in the `SV3` family as `SV3-C40..SV3-C51`, preserving their already-reviewed numeric suffixes for traceability. No schema-v3 control remains in the plain witness/machinery `FM-C40..FM-C51` space. Code-health's oracle executed on the current composed postimage reports family census `FM=46 SV3=12` and PASS.

The earlier high-band numeric corrective `cigate-schema-v3-control-renumber-highband-v1.patch` is **superseded** and must not be routed as the active batch candidate.

## Exact ordered chain

The active schema-v3 chain is an ordered quintuple:

1. implementation v1 — sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
2. post-review hardening v1 — sha256 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`
3. posix quoting corrective v1 — sha256 `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`
4. post-WIT control-renumber v1 — sha256 `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366`
5. SV3 namespace corrective v1 — sha256 `44022647b952615c2893d4b9224aacd7e82ed25872b2110d86f8769126c39fdf`

The fifth patch was generated against post-quadruple blob `0a56ce4b1f94f91e219e46a93eff57522a57073e` with generation postimage `3cd6f89ccca9b0d492bef9ececf6dd12cf059809`. Canon then drifted: Atlas's `a6c8ffe8` consolidated-pass completion added witness controls `FM-C44..FM-C46`. The same exact patch still applies cleanly at current canon and produces current composed postimage `1d283183b987c9586e2b08f6f700f9c93136613c`. The patch header's original generation blobs are therefore not the current final composition blobs; current final bytes are validated directly below.

## Current collision shape corrected

At current canon `372965bf1c436bde183137743f99208827626384`, the pre-namespace post-quadruple blob is `50c226f700bc72b62b688ab14a5228faedd23a2c` with 58 registrations and duplicates exactly:

```text
FM-C40,FM-C41,FM-C42,FM-C43,FM-C44,FM-C45,FM-C46
```

This corrects the exact duplicate list in code-health's long-running full-family dry-run report, which says only `FM-C40..FM-C43`. It does not invalidate that report's central composition result or add a second semantic blocker; the same SV3 corrective is sufficient because it namespaces the entire schema-v3 control block.

## Corrective mechanics

For schema-v3 control bodies only:

- `control('FM-C40..C51'` becomes `control('SV3-C40..C51'`;
- scratch fixture tags `c40..c51` become `sv3-c40..sv3-c51`, avoiding filesystem fixture collisions with canon witness controls that legitimately retain `FM-C40..FM-C46`;
- canon witness controls `FM-C36..FM-C46` are not renamed or behaviorally modified;
- the duplicate-ID meta-control extraction is generalized from `/control\('(FM-C\d+)'/g` to `/control\('([A-Z0-9]+-C\d+)'/g`, matching the family-aware grammar used by code-health's disjointness oracle.

The duplicate-ID regression control's function remains the backstop vindicated by code-health and the CTO. Its schema-family label is `SV3-C51`; the CTO's reference to FM-C51 is implemented as preservation of the control design/function, not exemption from the universal schema-family namespace rule.

## Machine validation

Validation transcript: `cigate-schema-v3-control-namespace-sv3-validation-2026-12-18.txt`, sha256 `6007e694bca72908a23f28ab7e8a633e573c7111e9cfb893ca07d8b8cfd6d004`.

At validation canon `372965bf1c436bde183137743f99208827626384`:

- ordered application of all five patches with `git apply --cached`: exit `0` for each;
- working-tree application in a clean validation worktree at the same canon: exit `0` for each;
- final positive-controls git blob: `1d283183b987c9586e2b08f6f700f9c93136613c`;
- postimage sha256: `f177fa87a4682db7ac82f6934fc458f7b148bcbb691235dface51a1b8031f8ad`;
- postimage bytes: 63,973; LF-only (`0 CR`, `0 NUL`);
- control count: 58;
- duplicate control IDs: zero;
- schema namespace count: 12;
- code-health pairwise-disjointness oracle: exit `0`, `registrations: 58, unique: 58`, family census `FM=46 SV3=12`;
- duplicate-oracle mutation probe: mutation introducing a second `SV3-C40` is detected exactly as duplicate `SV3-C40`;
- positive controls: **58/58 pass**, including canon `FM-C44..FM-C46` and schema `SV3-C40..SV3-C51`;
- focused vitest suites: **100/100 pass** in 2 files;
- `tsc --noEmit`: exit `0`;
- focused eslint over the nine composed implementation/test/harness surfaces: exit `0`;
- `node --check` on the four harness/rollup JS entrypoints: exit `0` each.

Validation remains Windows development-host evidence only. After merge of fleet canon through CTO adjudication `175865f7d3c5a33b170f72b386806077e593aa6a`, CI Doctor rechecked the schema-v3 target surfaces: zero drift in any of the nine implementation/test/harness files since validation canon `372965bf`, and zero drift in `positive-controls-journal-producer.mjs` since `a6c8ffe8`. The validation above therefore remains exact for the current composition surface, while final batch-landing canon still requires fresh re-measurement.

## Review posture and boundaries

The patch is intentionally small and mechanical, but it changes final evidence identifiers. Prior review of post-WIT renumber v1 does not transfer to final composed bytes. Fresh independent non-author review should verify:

1. exact patch sha256 and ordered-chain application;
2. pairwise disjointness of the `SV3-C*` schema family and plain `FM-C*` witness family;
3. zero duplicate exact identifiers in final composed bytes;
4. byte-preservation of canon witness control bodies;
5. positive-control output and the duplicate-oracle mutation probe.

No product, validation implementation, harness, scanner, test, documentation, or certification bytes are landed by this evidence. This is not Linux certification evidence, not batch authorization, and not a run-2 unblocker. Final composition must still be remeasured at actual batch-landing canon because witness machinery remains a moving surface.
