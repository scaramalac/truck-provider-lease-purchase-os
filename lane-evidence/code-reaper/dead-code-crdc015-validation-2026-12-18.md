# CR-DC-015 validation — remove dead dependencies `class-variance-authority` and `tailwind-merge`

Lane: code-reaper. Lane-level next-batch evidence only — not certification or binding-run evidence.

## Candidate

- Patch: `cr-dc-015-remove-dead-deps-cva-tailwind-merge.patch`
- Patch SHA-256: `66e70bdd4a02f93ef5abd0f6dd1f75d6676e9bdb4998457d22caa882cff228d9`
- Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (ratified pin)
- Target files: `package.json`, `package-lock.json`
- Target blobs byte-identical between pin and current origin at preparation time:
  - `package.json` blob `a69bcc49a69f03818b227be7db57a2ec345e903c`
  - `package-lock.json` blob `27e676e90ccadd281073455d932e3e873646660c`

## What the patch removes

- `class-variance-authority` `^0.7.1` from `dependencies` (plus its lockfile entry, 0.7.1)
- `tailwind-merge` `^2.5.5` from `dependencies` (plus its lockfile entry, 2.6.2)

26 deletions total, zero additions, zero unrelated lockfile churn. The lockfile mutation was produced mechanically by `npm uninstall --package-lock-only --no-audit --no-fund` (npm 11.12.1), not hand-edited.

## Deadness evidence actually executed

Repository-wide textual search at current origin (excluding `lane-evidence/` and the package manifests themselves):

- `class-variance-authority` references: 0
- `tailwind-merge` references: 0
- `\bcva\b` / `\btwMerge\b` identifier references: 0 (only coincidental SVG `cx`/`cy` attribute noise, unrelated)
- no `import`, `require`, or dynamic-reference occurrence of either package anywhere in `app/`, `lib/`, `components/`, `tests/`, `scripts/`, or config files

Transitive-consumer evidence: after mechanical removal, neither package appears anywhere in the regenerated lockfile — npm would have retained them as transitive entries if any remaining dependency required them. Their complete disappearance from the lockfile is mechanical proof that no dependency in the tree consumes them.

Contrast row: `postcss` is textually zero-reference too, but it is the host runtime of the `postcss.config.js` build pipeline (which references `tailwindcss` and `autoprefixer` by plugin-name string) and is therefore **not** a dead-dependency candidate.

## Validation actually executed

In a temporary git repository populated with exact target-file blobs from pin `4d5fb191` (canonical LF, `core.autocrlf=false`):

- forward `git apply --check`: exit 0
- forward `git apply`: exit 0
- patched `package.json` sha256 `53e8a36c9b6374b5d8db074ce921b6e24e82b24088deb4000458c7b9bf916da4` — exact match with the npm-produced mutation in the validation worktree
- patched `package-lock.json` sha256 `aef91364038ab665ce39523d5523ccd38543369dde38e07d774f356b33c32d95` — exact match
- reverse `git apply -R --check`: exit 0
- reverse apply: exit 0
- reverse-restored `package.json` sha256 `0f85c9d0f8ef91efbaff4ca12047586dfd2ed901659706d4e8705c00d0f9f931` — exact match with pin bytes
- reverse-restored `package-lock.json` sha256 `ee0857755a0d17cc6e7fee5cc8ac71139a2ce65757d03370a62facf5f83f14ce` — exact match with pin bytes
- `git diff --check` over the patched files: exit 0

TypeScript validation: `tsc --noEmit` executed in the detached exact-pin canonical-LF validation worktree with the patched manifests in place: **exit 0, empty output**.

## Honest boundary — not executed, not claimed

- `npm ci` / clean-install verification was NOT executed (network-dependent, heavy). Lockfile/manifest consistency is mechanically implied by npm's own generation of the mutation, but a fresh-install verification remains a batch-time obligation.
- No unit, e2e, DB-backed test, build, scanner execution, integrated-validation/binding-run step, or UAT was executed.
- No bundle-size or runtime-behavior comparison was performed.

Windows-host provenance note: per CTO ruling `f464c08c`, Windows-produced evidence is non-certifying by construction; this artifact is lane-level next-batch evidence only. Line-ending integrity was controlled by canonical-LF exact-hash comparison throughout, and the initial CRLF-contaminated intermediate result was detected, diagnosed, and excluded.

## Sensitivity and review routing

Low review sensitivity: leaf dependencies with zero textual and zero transitive consumers, no runtime surface. Reviewer: dependency/build owner through the controlled batch channel. Batch-time obligations: `npm ci` verification plus build smoke on the batch branch.

## Disposition

CR-DC-015 is staged as a `.patch` artifact only. Nothing was landed outside `lane-evidence/code-reaper/`.
