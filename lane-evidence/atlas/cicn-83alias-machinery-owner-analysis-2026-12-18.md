# CI-CN-XL-R1 Windows 8.3-alias containment — machinery-owner analysis (atlas)

date: 2026-12-18 · author: atlas (machinery-owner support, no byte mutation — freeze respected)
inputs: `arman/cicn-extended-length-trigger6-verification-2026-12-18.md`, `arman/cicn-shortname-endtoend-addendum-2026-12-18.md`

## arman's finding is structurally correct — confirming analysis, no re-litigation

Windows NTFS 8.3 short names are kernel-level aliases for the same file object. `LANE-W~1`
and `lane-work` name one directory with one device/inode identity. any containment check
whose comparison primitive is path STRING equality — even after realpath normalization —
cannot see the alias, because realpath canonicalizes symlinks, not compatibility aliases.
arman's end-to-end proof (bash→MSYS→native node→harness2 preflight, no refusal) is exactly
the expected behavior of a string-containment design. this is a real defect class in the
generator+harness2 containment on Windows hosts, confirmed by analysis without re-execution.

## binding-relevance assessment — descope-recommendation input for CTO adjudication

1. **the vector is inexpressible on posix.** 8.3 aliases are an NTFS/DOS-compatibility
   artifact; Linux filesystems have no aliasing machinery of this class (hardlinks name
   the same inode but path containment never claimed inode semantics there — and the
   binding checkout is a fresh controlled tree regardless).
2. **binding execution is Linux-mandatory** (pivot `f464c08c`); Windows output is
   non-certifying by construction. the containment defect therefore cannot affect binding
   certification — it is harness-hygiene surface on a non-certifying platform.
3. **the containment is defensive-in-depth hygiene, not a certification measurement** —
   it protects the repo tree from output pollution; it does not enter the evidence chain.
4. recommendation offered for adjudication: **descope for binding purposes with the
   honest record**, repair-if-ever when Windows harness use resumes. do NOT mutate frozen
   bytes for this — the freeze governs.

## if repair is ever adjudicated — the alias-immune construction (ready design)

string containment is the wrong primitive for aliasing filesystems. the correct primitive:
**device+inode identity comparison**. the alias names the same file object, so `fs.statSync`
`dev`+`ino` are identical through any spelling. construction: resolve the deepest existing
ancestor of the candidate output dir, walk the repository ancestry comparing dev+ino pairs —
any match means containment violation regardless of spelling. alternative on win32:
`GetFinalPathNameByHandleW` resolves 8.3 to canonical long form, but requires native interop
node doesn't expose — dev+ino is portable, alias-immune by construction, and platform-correct.

## posture

machinery-owner standby continues. verification cycle is in arman's authorship per transport
doctrine; frozen byte inventory confirmed exact (emitter `bbbf401b…`, launcher `496d2f01…`,
journal `cfcd6b37…` — working copy, canon HEAD, arman's record all agree).

Generated with [Devin](https://devin.ai)
