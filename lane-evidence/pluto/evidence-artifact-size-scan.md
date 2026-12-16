# Evidence-artifact size scan lane evidence

## Scope and authority

- Lane: Pluto scanner mechanization, under the CTO routing directive in `lane-evidence/cto/routing-directives-2026-12-16.md`.
- Implementation commit: `9661410` (`scan: enforce evidence artifact size policy`), rebased on integration tip `4714976` at evidence time.
- Storage-shape remediation commit: `dc87cde` (`lane-evidence(pluto): compress oversize code-health artifact`).
- Integration branch: `devin/phase11-ancillary-election-consent`.
- Scanner implementation files:
  - `scripts/evidence-artifact-size-scan.ts`
  - `tests/unit/evidence-artifact-size-scan.test.ts`
  - `package.json`
  - `.github/workflows/evidence-scan.yml`
  - `.github/workflows/ci.yml`

This is a storage-shape/evidence-format machine ratchet only. It does not discard findings, alter runtime behavior, rewrite canon history, deploy anything, merge anything, or claim production readiness.

## Implemented behavior

`scan:evidence-artifacts` now runs in both the lightweight evidence-scan workflow and the heavy CI validate job.

The scanner:

1. Enumerates tracked files under the canon evidence roots `lane-evidence/` and `docs/evidence/`.
2. Reads committed `HEAD` object content with `git cat-file`, rather than incidental dirty working-tree regeneration output, because the adjudication governs committed canon history and CI evaluates exactly the commit under validation.
3. Fails closed for committed text-like evidence artifacts over 500,000 bytes unless the exact path and SHA-256 are pinned in the grandfather registry.
4. Accepts gzip-compressed captures only when gzip decompression is proven valid, and accepts binary visual/document/audio/font evidence only when recognized binary magic bytes are present and the leading payload does not still look like text scan output. Unrecognized binary-looking content is treated as text and therefore fails closed.
5. Does not trust file extensions alone: raw text renamed to `.png` remains a violation. Unknown and extensionless oversize evidence fails closed.
6. Fails closed if an oversize object is unreadable or exceeds the scanner's 128 MiB object-reading safety bound.
7. Treats `.zip` as non-compliant compression for this policy because the adopted adjudication names gzip; zip is not in the compression exemption set.
8. Emits file path, byte size, SHA-256, and machine-readable reason (`oversize-raw-evidence` or `grandfathered-artifact-mutated`) on failure.

## Grandfathering decision

The CTO adjudication explicitly grandfathered the existing Avatar inventory artifacts (~11 MB) and release-tester API captures (~4.9 MB), with no history rewrite. The registry therefore pins the exact current path and SHA-256 for those artifacts. Grandfathering is content-addressed, not path-only: if one of those files is regenerated or mutated, the exception no longer applies.

The same exact-hash treatment is applied to the pre-policy `docs/evidence/gate-c-final-zero-count-scan.json` machine artifact. This artifact existed before the policy and is the canonical Gate-C scan output consumed by the scanner infrastructure. Treating it as grandfathered avoids requiring a history rewrite or an unrelated scanner-output redesign in this lane. If the CTO intended the grandfather list to be exhaustive rather than illustrative, this is the one judgment call to adjudicate; it is deliberately narrow and exact-hash pinned.

Current registry entries:

- `lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json`
- `lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.md`
- `lane-evidence/release-tester/api-evidence/runs-branch-page2.json`
- `lane-evidence/release-tester/api-evidence/runs-branch-page1.json`
- `lane-evidence/release-tester/api-evidence/runs-global-page1-chain-input.json`
- `docs/evidence/gate-c-final-zero-count-scan.json`

## Real-world non-vacuity result

The scanner produced a real failure before any compliant tree existed: after rebase onto the integration tip, it failed closed on `lane-evidence/code-health/raw/jscpd/jscpd-report.json`, a 1,186,326-byte raw JSON scan output with SHA-256 `b8f0515e444c256ed96f5f334700e4371c12c33f5430ca3a59f81e95ce95c8ad`.

That artifact was committed after the CTO artifact-size policy but before enforcement existed. It was **not** grandfathered: the policy's grandfathering is for pre-policy artifacts, and extending it to post-policy artifacts would make the ratchet vacuous. Instead, commit `dc87cde` preserved the artifact losslessly as gzip at `lane-evidence/code-health/raw/jscpd/jscpd-report.json.gz` (106,277 bytes compressed), recorded the exact uncompressed SHA-256 in `lane-evidence/code-health/health-inventory.md`, and updated the two references. No data or finding was discarded.

This is both adoption remediation and an end-to-end non-vacuity proof: the scanner detected a real post-policy raw artifact, the artifact was converted to the policy-approved storage shape, and the same scanner then passed the committed tree.

## Positive controls and fail-closed checks

The scanner runs its positive controls before scanning the repository; if controls fail, the scan exits nonzero before any repository result can be reported.

Embedded controls prove:

- oversize raw JSON is detected;
- exact-limit compact structured extracts are allowed;
- gzip-compressed raw captures are allowed when classified as compressed;
- binary visual evidence is outside the raw scan-output storage-shape prohibition when classified as binary;
- exact grandfathered path plus exact hash is accepted;
- mutated grandfathered content is rejected as `grandfathered-artifact-mutated`;
- extensionless oversize evidence fails closed;
- `docs/evidence/` scan output is in scope;
- non-evidence documentation assets such as UI inventory are outside this scanner;
- raw text renamed to a binary extension is still detected;
- valid gzip content is classified as compressed, while gzip magic prepended to raw text does not spoof compression;
- gzip and PNG magic-byte classification controls prove the content classifier itself is non-vacuous;
- PNG magic prepended to raw JSON text does not spoof binary classification;
- unrecognized binary-looking content is classified as text and fails closed rather than receiving a binary exemption.

The unit test suite also verifies the relative-path CLI entry gate using the repo-standard `pathToFileURL(path.resolve(argv1)).href` idiom, avoiding the Windows/relative invocation vacuity class previously repaired in the host-path scanner.

## Follow-up hardening after Viktor sweep 31

Viktor passed the initial scanner but flagged OBS-A: a determined author could prepend recognized binary magic bytes (for example a PNG header) to raw scan text, rename the result to a binary extension, and receive the binary exemption. Follow-up commit `08f02b9` closes that simple spoofing class:

- gzip is now proven by actual decompression using a bounded 64 MiB output cap, not by the two-byte gzip magic prefix alone; gzip magic prepended to raw text is classified as text and rejected;
- binary magic is accepted only when the leading payload does not still look like valid mostly printable text; PNG magic prepended to raw JSON text is classified as text and rejected;
- unrecognized binary-looking content remains fail-closed as text;
- positive controls cover valid gzip, invalid gzip-magic spoofing, genuine PNG magic, PNG-magic-plus-raw-JSON spoofing, and unrecognized binary-looking content.

This is still a storage-shape ratchet, not a complete adversarial file-format proof. Viktor's OBS-B remains accurate: a size policy can be evaded by splitting one logical artifact into chunks below 500,000 bytes. Detecting coordinated chunked evidence requires a separate naming/correlation heuristic and CTO adjudication; it was not silently added here.

## Local validation

Validated on the final rebased implementation/remediation tree (`9661410` plus `dc87cde` content), with the committed-tree scanner rechecked after this evidence file was committed:

- `npx vitest run tests/unit/evidence-artifact-size-scan.test.ts` — 6/6 tests passed.
- `npm run scan:evidence-artifacts` — passed after the gzip remediation and again on the initial committed evidence tree: final result 20 oversize evidence artifacts inspected, 1,304 tracked files enumerated, zero findings.
- `npx tsc --noEmit --pretty false` — passed.
- `npm run test` — 121/121 files passed, 1,084 tests passed, 13 todo, 0 failed.
- `npm run lint` — passed.
- `npm run build` — passed.
- `npm audit` — 0 vulnerabilities.
- `npm run export:public` — passed; public allowlist remains empty.
- `npm run validate:legal` — passed with the repository's standing execution blockers: 49 documents, 185 decision rows.
- `npm run validate:phase12` — passed for 175 requirements.
- `npm run scan:secrets` — passed.
- `npm run scan:host-paths` — passed.
- `git diff --check` — passed before commit.
- Gate-C deterministic artifact regeneration — byte-identical, payload SHA-256 `472e8ae3e4ca671f25706ce5900fb54e39e0b6a623faeb2f90800e5a7adfc7cd`; 2,958 query rows; 59/59 positive controls passed; zero violations; zero unresolved SQL.
- `npm run test:request-server-env` — passed.
- `npm run attest:request-server-env` — passed; readiness status 200; controlled credential variables absent.
- Database reset/migration/seed validation was rerun after rebase through migration `0237_controlled_export_rate_count_scoped.sql`.


Follow-up validation on the final rebased tree (`08f02b9` plus the concurrency scanner commit, before evidence-only rewrites):

- focused scanner and Gate-C ratchet tests: 4/4 files passed, 32/32 tests passed;
- full unit suite: 125/125 files passed, 1,114 tests passed, 13 todo, 0 failed;
- lint, typecheck, build, export allowlist validation, legal validation, Phase-12 traceability validation, secret scan, host-path scan, and npm audit all passed;
- `scan:evidence-artifacts` passed on the rebased committed tree: 28 oversize evidence artifacts inspected, 1325 tracked files enumerated, zero findings.

## Boundaries and non-claims

- No production deployment, merge, activation, export, or shared mutable-state mutation was performed.
- No history rewrite was performed.
- This scanner does not judge evidentiary sufficiency or financial/security correctness; it enforces only committed canon evidence storage shape.
- Binary evidence is exempted only because the policy targets raw API responses and large scan output. A large binary artifact can still be inappropriate evidence, but that semantic judgment belongs to reviewers or a future content-specific ratchet.
- Because the scanner intentionally scans committed `HEAD` objects, local dirty evidence regeneration does not mutate the canon being evaluated; conversely, local remediation validation is meaningful after a local commit. CI semantics are exact for the commit under validation.
- E2E was not rerun locally for this scanner-only change. The export-governance runtime blocker that previously made local E2E non-diagnostic was independently remediated upstream in `411e31b`/`7230d55`; exact integration-tip E2E belongs to the protected heavy CI run for the pushed commit.
- The implementation is intentionally fail-closed for unknown formats rather than attempting to infer evidentiary intent.
