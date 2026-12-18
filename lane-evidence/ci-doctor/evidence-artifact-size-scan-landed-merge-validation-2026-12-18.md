# CI Doctor — evidence-size scan landed-merge validation (2026-12-18)

Exact validation base: landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`, in a clean LF worktree created with `git -c core.autocrlf=false worktree add --detach` (post-create status count 0).

## Result

The evidence-artifact size scan is green on the exact landed merge:

```text
evidence-artifact size scan passed: 70 oversize evidence artifact(s) inspected, 3517 tracked files enumerated
```

| implementation | exit | elapsed | stdout |
|---|---:|---:|---|
| current committed scanner | 0 | 283,972 ms | 110 bytes, sha256 `e1b7804c2e7df1652468361762f88e70a2749f8d0e926a2e7a7bc2bc5bc4c573` |
| proposed ls-tree batching candidate | 0 | 21,083 ms | byte-identical, same sha256 |

The outputs are byte-identical (`cmp` exit 0); stderr was empty in both runs. This is a **13.47x** Windows-host speedup with no semantic output delta on the exact landed merge.

## Interpretation

- The pre-landing `grandfathered-artifact-mutated` failure is resolved in landed bytes; `docs/evidence/gate-c-final-zero-count-scan.json` is the canonical grandfathered `dbd82d88…` object.
- The previously published ls-tree candidate remains valid and output-equivalent after landing. Patch application with `git -c core.autocrlf=false apply` produced exact scanner sha256 `492fa3aed062f4ff40f70dbe276bd2f5e9a8e37b2aee7267114a024df5b9812b`, 13,928 bytes.
- Candidate remains proposed-not-landed pending independent review and authorized batch routing.

Operational note: the canonical committed patch blob is LF-only (`31630f8b…`, 2,320 bytes). A pre-existing Windows working-tree copy was observed CRLF-mutated while the index blob remained LF; validation therefore used canonical `git show HEAD:<patch>` bytes. This is a host working-tree provenance hazard, not a defect in the committed patch object.

Machine record: `lane-evidence/ci-doctor/evidence-artifact-size-scan-landed-merge-validation-2026-12-18.json`.
