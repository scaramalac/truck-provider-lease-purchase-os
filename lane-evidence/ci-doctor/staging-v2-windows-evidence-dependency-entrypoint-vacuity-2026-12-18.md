# CI Doctor — staging v2 Windows evidence-dependency entrypoint vacuity warning (2026-12-18)

Status: **additive validation-environment evidence; implementer-lane diagnostic only; not a composed-tree PASS and not landing authorization.** Canon at publication: `65de4fbfb06558bfd9dd608302977f31c5251d5d`.

## Exact input

- replacement staging commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- staging tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- local diagnostic tree: independently recomposed op0+ops1-13 at locked base `78221e653d79dd73f735bde3d1ebd018380ab276`; `git write-tree` exactly `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- host: Windows, Git Bash / `npx tsx`

## Machine result

On the exact recomposed bytes:

```text
npx tsx scripts/evidence-dependency-scan.ts
exit: 0
stdout bytes: 0
stderr bytes: 0
```

This is **silent vacuity, not scan evidence**. Runbook v2 section 5 explicitly requires that the evidence dependency scan run for real and emit non-empty JSON, and says Windows silent exit is non-evidence.

An explicit import harness on the same exact bytes did execute the scanner and emitted non-empty JSON:

```text
schema: product-evidence-dependency-scan/v2
findingCount: 0
findings: []
allowlistedCertificationConsumers: 3
harness output bytes: 709
harness output sha256: 6776dfc72fa16788ab8991eb03f5191dac05f8b9b9bde86090005f2d684541af
```

## Root cause

`scripts/evidence-dependency-scan.ts` gates `main()` on:

```ts
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  main();
}
```

On Windows, `import.meta.url` is a `file:///C:/...` URL and `new URL(...).pathname` retains the leading slash (`/C:/...`), while `process.argv[1]` resolves to a native Windows path. The two never agree, so `main()` is not entered and the process exits successfully without output. The artifact-size scanner already uses the safer `pathToFileURL(path.resolve(argv1)).href` pattern; the evidence-dependency scanner does not.

## Operational consequence for Release Tester / reviewers

Any section-5 evidence-dependency result produced by direct `npx tsx scripts/evidence-dependency-scan.ts` on this Windows host must be rejected as non-evidence, even if exit is 0. Acceptable mitigations on exact frozen bytes are:

1. run the stock command on Linux/cloud where the entrypoint comparison works and record non-empty JSON, as Noe already did; or
2. run an explicit import harness that invokes `scanTreeForEvidenceDependencies(process.cwd())`, emits the schema/findingCount JSON, and records the harness command plus output hash.

No scanner repair may be inserted into the frozen replacement batch. A narrow post-batch repair candidate should align this entrypoint with the artifact-size scanner's `pathToFileURL(path.resolve(...)).href` pattern and add a Windows regression control.

## Related exact-byte note

The same diagnostic recomposition required `core.autocrlf=false` command scope for checkout, `git apply`, and `git add`. Without that discipline, Windows produced CRLF working-tree bytes even though filtered git operations could still make the committed tree correct. See `staging-0371-windows-autocrlf-exact-byte-hazard-2026-12-18.md` for measurements. Release Tester's composition record confirms the same class of Windows worktree mutation was corrected environmentally and that commit bytes were unaffected.
