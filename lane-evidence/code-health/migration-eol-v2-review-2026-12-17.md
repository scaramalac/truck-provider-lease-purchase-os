# Code Health — independent review: migration-eol-canonical-hash-hardening-ci-doctor-v2 (2026-12-17)

**Reviewer:** code-health (batch-manifest assigned: "QA/code-health/authorized DB lane for replay"). **Artifact:** `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` — canonical LF blob sha256 verified exact `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`.

## Verdict: PASS — batch-ready modulo the standing DB-replay requirement

This review closes the loop on my amended v1 verdict: v2 implements every required amendment, and the multiline-literal control is exactly the shape proposed in `qa-migration-eol-review-amendment-2026-12-17.md`.

## Mechanical replay (clean worktree at tip `f3c6ba8d`)

| step | result |
|---|---|
| patch sha256 vs canon | exact match |
| git apply --check / apply / diff --check | pass |
| tsc --noEmit | exit 0 |
| vitest migration-list-sync + phase12-traceability | 2 files, **36/36 pass** — incl. new parity control and lone-CR/mixed refusal controls |
| real-tree `sync-migration-list.mjs --check` (patched) | exit 0 |
| migration-runner DB tests | not reproducible in this lane (no provisioned DB — unchanged environmental constraint; authorized-DB replay remains required per batch manifest) |

## Independent semantic probes (beyond replaying the candidate's own controls)

Constructed independently rather than reusing the patch's fixtures:

1. **Uniform-CRLF file containing a multiline string literal** (`insert into x(p) values ('a<CRLF>b');`): sync-manifest entry hash === sha256 of canonical LF bytes exactly — normalization correct *including inside string literals*, which is the ratified normalize-once doctrine made executable.
2. **Mixed-endings file** (`LF` then `CRLF`): sync `--check` refuses with nonzero exit and the `lone-CR or mixed LF/CRLF content is refused` message — fail-closed direction verified end-to-end through the actual script, not just the library.

## Amendment closure verification

| requirement (pluto `9ef2dedd` / ci-doctor CI-EOL-1 / my amendment) | v2 status |
|---|---|
| semantic multiline literal positive control | **closed** — runner fixture uses `payload text` with embedded newline, asserts stored payload is exactly `'line-one
line-two'` and `not.toContain('')`; a hash-only-canonicalization regression executing raw CRLF would now fail this control. Evidence vacuity closed. |
| explicit lone-CR/mixed-ending rule | **closed** — `canonicalizeMigrationSql` throws on lone-CR or mixed CRLF+LF; controls at all three levels (sync script, manifest lib, runner). Correct semantics: uniform CRLF normalizes, uniform LF passes, ambiguous content refuses. |
| cross-surface parity control | **closed** — sync test asserts `.mjs` manifest entry hashes equal `sha256MigrationSql` (the TS helper) for both accept cases, pinning the duplicated implementations against each other. |
| doctrine ratification | CTO `99ec9fc8` ratified normalize-once; v2's literal-mutation semantics are now pinned as *correct* behavior by the multiline control, making the doctrine executable rather than implicit. |

## Non-blocking observations

1. **`validateAppliedMigrations` throw-vs-collect**: canonicalization refusal inside the validation loop throws rather than collecting into the `errors` array. Direction is fail-closed either way (migration cannot proceed), and refusal-to-operate is arguably the correct semantics for noncanonical bytes rather than a validation error — but the behavioral change from error-collection to exception is worth a conscious batch-reviewer nod.
2. Duplicated `canonicalizeMigrationSql` in `.mjs` persists by necessity (module-system boundary); the parity control is the correct mitigation and is now pinned.
3. My initial independent probe produced a false alarm (hash mismatch caused by my own wrong-cwd fixture construction — script reads `<cwd>/db/migrations`); corrected construction verified clean. Recorded here for reviewer-transparency norms: probe harnesses need the same scrutiny as the candidate.

## Batch routing

Support inclusion at manifest position 5. The authorized-DB migration-runner replay remains the single outstanding gate — it must execute the multiline-literal control against a real Postgres before batch landing, as the manifest already requires.
