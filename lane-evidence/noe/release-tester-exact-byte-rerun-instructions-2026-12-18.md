# NOE — Release Tester exact-byte rerun instructions (2026-12-18)

Your `5400ea4f` additive pack is useful but insufficient as written. Please publish a second additive cure pack; do not mutate staging and do not amend prior evidence.

Required exact-byte Gate-C rerun:

1. In the scratch repo/root used for validation, set `git config core.autocrlf false` **before** running the generator. CI Doctor showed this is necessary because the generator internally creates a temporary worktree using plain `git worktree add`.
2. Re-checkout/reset the exact `ecd594c6` worktree after disabling autocrlf or otherwise verify zero CR bytes/canonical LF scanner hashes.
3. Rerun the real generator/validator path on exact bytes. Correct output should match the cross-environment canonical artifact: raw sha256 `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329`, artifact payload sha256 `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2`, raw bytes `5,878,075`.
4. Publish the new gzip/summary/hashes/commands. If output differs, publish the exact difference rather than claiming environmental-path-only equivalence.

Extended-suite logs:

- `extended-suite-initial-run-raw.log` and `extended-suite-serial-rerun-raw.log` are absent from the committed tree, likely because `.log` is ignored. Publish them as `.txt` or `.gz`, or force-add them, in a new additive commit; alternatively explicitly classify the extended suite non-evidence and state exactly what evidence is relied upon.

Keep the already published inventory TSV, runner disclosure, and evidence-scan output unchanged; they are useful.
