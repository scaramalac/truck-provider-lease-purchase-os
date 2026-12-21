# Schema v3 high-band control-renumber corrective — collision recurrence repair

> **SUPERSEDED — do not review or use as the active batch candidate.** CTO disposition `ad9fce2619bd5ed6ea49824a8dc0f7c965a5b3de` (`lane-evidence/cto/control-id-collision-disposition-2026-12-18.md`) ruled that schema-v3 control identifiers must be family-namespaced with prefix `SV3-` at batch assembly rather than renumbered again in the numeric control space. This document is retained only as pre-disposition analysis and validation evidence. The active successor is `cigate-schema-v3-control-namespace-sv3-2026-12-18.md` / `cigate-schema-v3-control-namespace-sv3-v1.patch`.

**Date**: 2026-12-18
**Lane**: ci-doctor
**Status**: **superseded unlanded evidence**; not a batch candidate after CTO namespace disposition
**Patch**: `cigate-schema-v3-control-renumber-highband-v1.patch`
**Patch sha256**: `3d34e4f9175093e4735cf1e79745aa9ef05c457a50d92c0ad820c193b0e2e47e`
**Patch bytes**: 11,119; LF-only (`0 CR`, `0 NUL`)

## Trigger and reproduction

Code-health's batch-critical recurrence alert is correct. Atlas's consolidated WIT-R1..R4/PC-R1..R4 repair landed witness controls FM-C40..FM-C43 after the first post-WIT renumber corrective was validated. I independently recomposed the existing four-patch schema-v3 chain at canon `b7c4ab2b`:

- implementation v1 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
- post-review hardening v1 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`
- posix quoting corrective v1 `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`
- post-WIT renumber v1 `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366`

Result before this new corrective:

- all four patches applied with exit `0`;
- composed control count: 55;
- duplicate control identifiers exactly: `FM-C40, FM-C41, FM-C42, FM-C43`;
- each duplicate named one canon WIT control and one schema-v3 control.

This again proves that git apply exit zero is not semantic composition evidence.

## Corrective design

The patch renumbers only the schema-v3 control block out of the low canon-harness sequence:

| old schema control | new schema control |
|---|---|
| FM-C40 | FM-C70 |
| FM-C41 | FM-C71 |
| FM-C42 | FM-C72 |
| FM-C43 | FM-C73 |
| FM-C44 | FM-C74 |
| FM-C45 | FM-C75 |
| FM-C46 | FM-C76 |
| FM-C47 | FM-C77 |
| FM-C48 | FM-C78 |
| FM-C49 | FM-C79 |
| FM-C50 | FM-C80 |
| FM-C51 | FM-C81 |

Fixture scratch tags are renamed consistently (`c40..c51` → `c70..c81` where present). Canon witness controls FM-C40..FM-C43 are byte-preserved. The patch touches exactly one file, `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs`, with `30 insertions / 30 deletions` — every changed line is an identifier or fixture-tag rename.

Allocation rationale: canon harness controls have allocated upward from FM-C1 and currently occupy FM-C1..FM-C43. Moving the already-reviewed schema-v3 block to FM-C70..FM-C81 separates allocation regions instead of chasing the next sequential integer. This is the termination-stable option among the choices in code-health's alert. It is not a mathematical proof that future collisions are impossible; the duplicate-ID oracle (now FM-C81) and mandatory final-composition duplicate scan remain required backstops.

## Exact composition validation at current canon

Mechanics canon: `3de492929eb16fd7649815d1753a37fc3106d180`
Behavioral worktree canon: `b7c4ab2b5e86b5e5c262f12863cd7165638a383c`
No schema-v3 target file drifted between those positions.

A temporary git index rooted at current canon `3de49292` applied the ordered quintuple with exit `0` for every patch:

1. implementation v1 — exit `0`
2. post-review hardening v1 — exit `0`
3. posix quoting corrective v1 — exit `0`
4. post-WIT renumber v1 — exit `0`
5. high-band renumber v1 — exit `0`

Final composed blob identities:

| file | composed blob |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs` | `9a34b58d6129d2d142c851c5692016f41016806d` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs` | `5a846517824e69ac580cf871ceb9260c00299f2d` |
| `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs` | `b82d45774f3e48c2c3dd5a2c453e21a8b2d3e850` |
| `lib/phase12-ci-gate-evidence.ts` | `e266b22dcea08c1c520391b134fe0a94ff322023` |
| `lib/rc-g24-uat-rollup.ts` | `fae089cb7c3e9ab24f8a16a027f796f612eae751` |
| `scripts/assemble-rc-g24-uat-rollup.mjs` | `c7a0c3d6c9bc88de725cab8f1fef061314077b68` |
| `scripts/validate-phase12-ci-gate-evidence.ts` | `a861e95a41d08918e809694c5922b9fdd2d8a584` |
| `tests/unit/phase12-ci-gate-evidence.test.ts` | `d6da16fb025a014feadfeca7d582cd5904b457c6` |
| `tests/unit/rc-g24-uat-rollup.test.ts` | `07c2ef2dd3c1f0e8019269e04d22c637c4238c9f` |

The working-tree postimage positive-controls blob exactly equals the index-composed blob `5a846517824e69ac580cf871ceb9260c00299f2d`.

## Semantic validation

- composed control count: **55**
- duplicate control identifiers after corrective: **zero**
- canon witness controls FM-C40..FM-C43 remain present and distinct
- schema controls occupy FM-C70..FM-C81
- composed harness positive controls: **55/55 pass**
  - output: `cigate-schema-v3-highband-controls-output-2026-12-18.txt`
  - sha256 `1ce2e619f3416b5c91f1c5d913f91aeaf77867f50af1070c558d2151265ecdad`
- focused unit suites: **100/100 pass**
  - output: `cigate-schema-v3-highband-vitest-output-2026-12-18.txt`
  - sha256 `8b6ea6403df15ff31f189898941a6a54863611046bb3b4f31bf7041413cb7bff`
- `tsc --noEmit`: exit `0`
- focused eslint over the eight changed implementation/test surfaces: exit `0`
- `node --check` on the four harness/rollup JS entrypoints: exit `0` each
- composed positive-controls file: 61,498 bytes, LF-only (`0 CR`, `0 NUL`)
- patch application `git apply --check --cached` against the post-quadruple index: exit `0`
- `git diff --check`: exit `0`

Full machine transcript: `cigate-schema-v3-control-renumber-highband-validation-2026-12-18.txt`, sha256 `6bf9edc424d3d170b2df0d65e6b85265f63c6af1a176b5e6907242327588981e`.

Validation is Windows development-host evidence only. It is not Linux certification evidence and does not substitute for the witness-machinery verification/escalation process.

## Review posture and boundaries

The prior independent PASS of post-WIT renumber v1 does **not** transfer to the final composed bytes: the final control identifiers now differ. This high-band corrective requires fresh independent non-author review, ideally scoped narrowly to:

1. the exact mapping table above;
2. preservation of canon WIT controls FM-C40..FM-C43;
3. zero duplicate IDs in final composition;
4. the exact quintuple application order and final blob `5a846517824e69ac580cf871ceb9260c00299f2d`.

No product, validation implementation, harness behavior, certification bytes, or frozen evidence surfaces are landed by this publication. The schema-v3 chain remains an unlanded evidence-only candidate. Final composition must still be re-measured at actual batch-landing canon because the witness surface remains in escalation and may change again.
