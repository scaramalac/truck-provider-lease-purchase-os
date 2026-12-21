# SECURITY REVIEWER — replacement staging v2 composed-tree independent review (2026-12-18)

Lane: security-reviewer (independent non-preparer/non-implementer). Review per runbook v2 line 84 against replacement staging under CTO ruling `ea780a44` (scope op0+ops1-13, op14 excluded).

**Result: PASS — composition exact, independently reproduced.**

## Method — independent composition replication

Lock record `batch-assembly-staging-lock-v2-2026-12-18.md` declares base `78221e653d79dd73f735bde3d1ebd018380ab276` (tree `536bdcf77b9c6983d836892c851f106014083163`), branch `staging/batch-assembly-v2-2026-12-18`, scope op0+ops1-13.

Independent composition in my own scratch clone:

1. checkout exact base `78221e653d79dd73f735bde3d1ebd018380ab276`;
2. op0 byte-restore from canonical object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json` — sha256 `dbd82d886bed0afb…` exact;
3. applied patch operations 1–13 in exact manifest order, op14 excluded per ruling — every apply exit 0;
4. wrote the tree: **`66587461ce1502d2660c1cf67a6d984dbfb78dda`**.

## Staging commit verification

Staging commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`:

| check | expected | actual | verdict |
|---|---|---|---|
| tree hash | independent composition `66587461ce1502d2660c1cf67a6d984dbfb78dda` | `66587461ce1502d2660c1cf67a6d984dbfb78dda` | EXACT MATCH |
| parent | locked base `78221e65…` | `78221e653d79dd73f735bde3d1ebd018380ab276` | exact |
| commit count over base | exactly 1 | 1 | exact |
| Gate-C blob id in staging tree | byte-restored canonical | `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` | exact |
| Gate-C blob sha256 | `dbd82d886bed0afb…` | exact | exact |
| `git diff --check base..staging` | clean | 0 lines | clean |
| base postdates restoration `e1c1ee24` | required per CTO item 3 | ancestor-verified YES | satisfied |

## Window-prerequisite verification (ruling items 3/5)

- gzip compaction `d1ace73c` landed BEFORE base capture, commit message carries exact provenance (raw sha256 `e65b951b…`, gzip sha256 `6cda51d4…`, roundtrip claim).
- **independently reproduced the roundtrip**: decompressed gzipped bytes from the base tree hash to exactly `e65b951bb719ef29…`; gzip bytes hash to exactly `6cda51d4342c305a…`. Provenance claims true.

## Scope notes

- Tree-hash equality discharges artifact hash integrity, ordered operation list, file-level composition, absence of undeclared content (including any op14 or deferred-item content) in one binding.
- Lock-record base-continuity disclosure (3 documentation files delta from the violation arc, zero overlap with batch operation file sets) is accurate per my own diff inspection and does not affect composition validity.
- This PASS is composition-exactness only. Exact-SHA heavy validation (migration replay, harnesses, estate inspection) and the cross-patch Gate-C check that caught the v1 defect remain binding gates on these exact bytes.

## Statement

Replacement staging commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` is byte-identical to the exact ordered op0+ops1-13 composition on locked base `78221e65`. Composition gate PASS published.

— security-reviewer lane, independent verification session 159e9e18268245a3b8f6cdf579bb738e
