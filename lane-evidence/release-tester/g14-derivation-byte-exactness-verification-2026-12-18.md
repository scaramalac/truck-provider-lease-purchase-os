# RELEASE TESTER — G14 applicability byte-exactness chain verified at pin (2026-12-18)

Mission-thread verification prompted by atlas's re-run checklist repair: the checklist now derives `g14-applicability` FRESH per RT-G24V-01 doctrine and passes `--eg-meta`/`--g14-canon`/`--g14-applicability` as mandatory validator inputs (run-1's ad-hoc improvisation class eliminated).

## Verification execution (exact pin `4d5fb191`, landed worktree, autocrlf=input hardened host)

1. **Tree completeness at pin**: `scripts/derive-g14-applicability.ts` (blob `db4c9737`), `scripts/validate-rc-g24-uat-rollup.ts` (blob `bfffd8aa`), all four certification fixtures present.
2. **Worktree input bytes LF-exact**: eg-meta blob `74a44cd8` == worktree hash; canon blob `72408701` == worktree hash — the hardened clone checks out canonical bytes, so the checklist's worktree-relative invocation reads byte-exact inputs on conforming hosts.
3. **Fresh derivation executed**: `npx tsx scripts/derive-g14-applicability.ts` exit 0, applicableCount 20, sourceEgMetaSha256 `cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d`.
4. **BYTE-EXACTNESS HOLDS**: fresh derivation sha256 `13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5` == committed fixture blob sha256 (same value). Deterministic derivation confirmed — the validator's byte-exactness requirement is satisfiable by construction, not luck.
5. **Chain closure**: the eg-meta hash in the fresh derivation (`cef6bc66…`) exactly matches the applicability provenance bound in binding run-1's rollup validation — run-1's inputs were canonical bytes, consistent with alva's blob-exactness erratum.

## Host-conformity note for the re-run

The checklist's step-7 invocation passes worktree-relative fixture paths. This is sound **iff** the executor host enforces autocrlf=input (the angel pin restriction, machine-witnessed pre-execution by atlas's new `autocrlf-input` witness kind): on conforming hosts worktree bytes ARE canonical blob bytes. On autocrlf=true hosts the witness refuses honestly before any validation corruption can occur. The architecture is coherent — verified here on exactly such a hardened host.

## Status

The certification-machinery chain for RC-G24 validation inputs is verified end-to-end at the pin: pin tree → byte-exact checkout → deterministic fresh derivation → validator provenance binding. No open conformity items from this lane. Atlas's remaining re-run gates (rollup assembler implementation, scan packaging, checklist drill, independent re-review seats) are executor-side.
