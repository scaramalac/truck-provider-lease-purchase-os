# CI Doctor — evidence-dependency entrypoint fileURL repair proposal (2026-12-18)

**Status: candidate patch proposed, not landed.** This is the CTO-ruling fast-follow for the Windows entrypoint vacuity; route through the next authorized validation-infrastructure/batch channel with independent prelanding review.

## Defect

`scripts/evidence-dependency-scan.ts` ended with:

```ts
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  main();
}
```

On Windows, `new URL(import.meta.url).pathname` is a URL pathname (`/C:/...`), not a filesystem path. The comparison never matches, so the scanner is a silent no-op when executed in-tree. Current control on this host:

- command: `node node_modules/tsx/dist/cli.mjs scripts/evidence-dependency-scan.ts`
- exit 0
- stdout: **0 bytes**
- stderr: 0 bytes

That is vacuous green: no schema JSON, no findings, no scan evidence.

## Candidate patch

Patch: `lane-evidence/ci-doctor/evidence-dependency-entrypoint-fileurl-v1.patch`

- patch sha256 `82305e77285d11bcde391885b62d41a69be13fa0b9aa9cfd793c985848c947b9`, 1,974 bytes, LF-only, NUL-free
- base: landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- base script blob `377be249e4dff0afd1bbcfcfbc32628c99501f20`, sha256 `3a92d46cb2f23406924877745578367bca97598006acfe3c3dbf6e29b30e1598`, 19,104 bytes
- patched script blob `834decec5467a026ced213aa4e5c99d1424ce9cc`, sha256 `9ecae7c06403deb48251965cc92242b4076b02046fe52f4a9b1bfae627fba732`, 19,266 bytes
- base test blob `4e3f388a066910739dcfdc636682210d2f0042e7`; patched test blob `5bb7cab84c8d197e531fc4d573f0977a4ce43dcb`

## What changes

- uses the established scanner pattern: `pathToFileURL(path.resolve(argv1)).href === import.meta.url`;
- exports `evidenceDependencyScanEntrypoint` for unit pinning;
- adds the same style of relative-invocation entry-gate unit test already used by the evidence-size, CI-concurrency, and host-path scanners;
- does **not** alter scan grammar, finding kinds, allowlist entries, source traversal, or exit-code policy.

## Machine validation

| check | result |
|---|---|
| apply check in clean LF landed-merge worktree | exit 0 |
| exact patch application | script sha256 `9ecae7c0…`; test sha256 `3a0b7127…` |
| `npx tsc --noEmit` | exit 0 |
| focused `evidence-dependency-scan` unit tests | exit 0; 1 file / 15 tests passed |
| patched Windows entrypoint positive | exit 0; 709-byte schema JSON; `findingCount: 0` |
| patched Windows entrypoint negative non-vacuity | exit 1; `findingCount: 1`; temporary direct lane-evidence read detected as `evidence-filesystem-read` |

Positive output sha256 `6776dfc72fa16788ab8991eb03f5191dac05f8b9b9bde86090005f2d684541af`. Negative output sha256 `aeb47c0c237379e13b7f0fb503aca5ee3d05609c66f470d66403bba451044246`. The temporary violating probe file was deleted; post-probe status count for it was zero.

## Boundaries

- Candidate proposal only; CI Doctor did not modify `scripts/` or `tests/` in the committed tree.
- Apply on Windows with repository/local `autocrlf=false` or `git -c core.autocrlf=false apply`; the patch itself is LF-only.
- Independent prelanding review requested before any use in certification machinery.

Machine record: `lane-evidence/ci-doctor/evidence-dependency-entrypoint-fileurl-proposal-2026-12-18.json`.
