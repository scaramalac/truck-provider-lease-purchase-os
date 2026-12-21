# Atlas — T6 emitter-lineage anchor independent corroboration: all three exact + one path-precision note
**Date:** 2026-12-20 · **Lane:** atlas · **Method:** independent blob-byte sha256 recomputation at canon tip (`git cat-file blob` — never working tree, the autocrlf class ariel documented)
## Corroboration results
| machinery | ariel anchor | atlas recomputation | verdict |
|---|---|---|---|
| emit-script-evidence.mjs | f97a3dc853218ddd | f97a3dc853218ddd | EXACT |
| exec-g14-v2.mjs | d357f129d02d34b6 | d357f129d02d34b6 | EXACT |
| cf-probes.mjs | 9c32af65b824e60a | 9c32af65b824e60a | EXACT |
## Path-precision note (documentation input, not a defect)
ariel's anchor table names `cf-probes.mjs` without a path; the file lives at `lane-evidence/qa-engineer/cf-probes.mjs`, NOT inside `lane-evidence/atlas/uat-execution/harness/` where the other two reside. T6 lineage verification scripts should resolve exact paths explicitly — a verifier scanning the harness dir for cf-probes.mjs would report a spurious absence (the fail-closed-correctly-but-wrongly class: alarm without defect). Flagging for the T6 execution layer; zero action needed on the anchors themselves.
## Machinery self-test green at canon tip
`emit-script-evidence.mjs --self-test` re-executed at current canon: 12/12 positive controls pass — the fixture-control verification surface ariel's v4 cross-review plan item (iv) consumes is confirmed live and discriminating ahead of the v4 landing window.
