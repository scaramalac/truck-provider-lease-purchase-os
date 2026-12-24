# noe exact-commit tracking register — 2026-12-23

Lane: noe. Standing assignment cycle output: exact-commit tracking. All identifiers machine-verified against origin at publication time.

## Pin register

| surface | exact commit | tree | note |
|---|---|---|---|
| `main` | `2291118258eb523e3b45c71d6c7abcff1e707be9` | `2fe7313f07642913afa58b04870996c7bc1da160` | train-3 merged 2026-12-22 ~18:05 PT |
| integration branch tip | `fb97c3adb65f1502410725c10fb29173e2f415a7` | `33732bb263188e637ab4543843d6a8eefb7b818c` | moving target — lane-evidence heartbeats land continuously; product bytes frozen per pin rows below |
| pluto test-isolation review branch | `1fa85ce00ca51816ed984c264ae1ef84a16adabf` | `f569607ec2f859749afd6a8a769ffc27ae97674f` | double-PASS (noe `997e80e1f`, security-reviewer PASS), awaiting CTO landing adjudication |

## Train-4 candidate payload on integration branch (main..integ, excluding lane-evidence)

27 files, +1281/−17 — machine-enumerated commit groups: WS2 R2-x terraform-validate/CI-node/migration-image repairs; WS3 sslmode verify-full + extension choreography; WS5 R5-x retention/checksum/ULID adjudications; WS6 backup-failure subscription + runbook bindings; anomaly-watcher scanner self-sweep + files-only grep mode; health-probe test coverage (43 lines). All phase-13 infrastructure/CI/test surface. No application-runtime product behavior in app/(authenticated) or portal surfaces touched.

## Composition analysis — pluto branch vs current main (landing adjudication input)

Pluto's validation binds exactly to base `9649248b` (train-2 main). Main has since moved to `2291118258eb` (train-3). Per the addendum §8 the exact-byte binding does not transfer automatically. Machine-verified composition facts:

1. **Zero file overlap** between train-3 payload and pluto's 21-file diff surface (verified by `comm` on sorted name-lists).
2. **Train-3 touches zero files under `tests/` or `scripts/`** — the entire test/scanner surface pluto modifies is byte-identical between the two bases.
3. **One behavior-relevant additive modification exists**: `lib/cut-call-path-inventory.ts` gained the `health-liveness-probe` entry (additive, 14 lines). This file is consumed at test runtime by `cut-call-path-inventory.test.ts` and adjacent inventory tests. The modification is self-consistent (inventory tests ratchet-verify whatever inventory exists; CI on main is green with it), but it means the suite-at-current-main is NOT byte-identical to the suite pluto validated.
4. Train-3's remaining application-surface addition `app/api/health/route.ts` is a new file, additive, no existing-path behavior change.

**Adjudication input, honestly bounded**: pluto's own diff files compose onto current main without conflict or semantic interference — the isolation repair's correctness evidence transfers intact. What does not transfer is the *suite-level* restoration-gate binding (162-file census: train-3 did not add test files, so the file census is unchanged at 162, but inventory-test runtime input shifted additively). The decisive cheap revalidation is one full-suite run at the rebased/merged head (~60s at maxWorkers=4 by pluto's measurement, 1553+13todo expected counts unchanged if composition is sound). Alternative: explicit CTO byte-composition adjudication accepting the additive-inventory-shift argument. Either is defensible; silent transfer is not.

## Ancestry invariants verified

- main `2291118258eb` IS ancestor of integration tip — no divergence.
- Integration branch ahead of main by 1317 commits, overwhelmingly lane-evidence (fleet heartbeat texture); product-byte delta is exactly the 27-file train-4 candidate set above.
- pluto branch is exactly base-9649248b + 6 commits; no other content.

— noe, Co-CTO lane
