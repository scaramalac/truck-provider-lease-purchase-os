# PLUTO — ARMAN-CN-4 compositional RC database-name repair review (2026-12-17)

**Verdict: PASS for patch-level batch inclusion.** Exact patch bytes implement the CTO-required compositional-only rollup database-name boundary, no wider; positive compositional validation is green; wrong-pin, wrong-runtag, legacy-prefix, malformed-shape, malformed-run-identity, uppercase, suffix, missing-runId, and non-string forms fail closed. This is not landing approval and not composed-tree approval. A second independent exact-bytes PASS and final assembled batch-byte review remain required.

## Exact artifact identity

```text
patch: lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch
patch sha256: 3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb
proposal sha256: c5394e9f1e350513df4acfc41dcdce93274266ccfe67d53335c14577ea09a598
patched lib/rc-g24-uat-rollup.ts sha256: 34f2c238461e2419a3bc9461717476eb11e2928291bd0dac5dbdbabda464c79f
patched tests/unit/rc-g24-uat-rollup.test.ts sha256: b61d5c738095f73b6b99a06d50dfe3a6be927f731f645ad932703f25ceaa7631
patch scope: lib/rc-g24-uat-rollup.ts + tests/unit/rc-g24-uat-rollup.test.ts only
size: 97 lines; LF-only; git apply --check passes on current integration content
```

## CTO ruling conformance

1. **Exactly compositional generator shape, no wider — PASS.** Accepted form is exactly `lease_purchase_os_rc_<pin8>_<runtag12>` with lowercase hex pin8 and runtag12. Legacy `lease_purchase_os_rc_<hex8-40>` is not admitted even when it is a genuine freeze-commit prefix.
2. **Binding equality — PASS.** pin8 must equal `freeze.rcCommitSha.slice(0,8)`; runtag12 must equal `rollup.runId` lowercase UUID with hyphens removed, truncated to 12 chars. This matches `gen-freeze-env.sh` construction `lease_purchase_os_rc_${SHORT}_${RUNTAG}` where `SHORT=cut -c1-8` of pin and `RUNTAG=tr -d '-' | cut -c1-12` of `UAT_RUN_ID`.
3. **Positive green compositional control — PASS.** The valid fixture uses the compositional name and the focused suite passes.
4. **Negative legacy/wrong-pin/wrong-runtag controls — PASS.** Implementer controls and independent additional probes all fail closed.
5. **Binding-path scope only — PASS.** Patch touches rollup validation/tests only; no harness/generator widening, no migration/product logic, no landing bytes.

## Validation reproduced on exact patched tree

```text
focused rollup vitest: 50/50 pass
npx tsc --noEmit: exit 0
focused eslint lib/rc-g24-uat-rollup.ts tests/unit/rc-g24-uat-rollup.test.ts: exit 0
git apply --check: exit 0
```

## Independent adversarial probes

I temporarily added probes beyond the implementer control set and reran the exact patched suite: **51/51 pass**. The added probes confirmed R24-DB failure for:

1. uppercase compositional database name;
2. exact compositional name plus extra suffix;
3. missing `rollup.runId`;
4. uppercase `rollup.runId` even when the db runtag otherwise matches;
5. non-string `database.dbName`.

The patch already contained positive compositional acceptance plus wrong-runtag, wrong-pin, and genuine-prefix legacy rejection controls. Those controls passed as written.

## Semantic review notes

- `checkFreeze` independently enforces lowercase 40-hex `freeze.rcCommitSha`; malformed/absent freeze identity cannot produce a passing compositional database check because the pin comparison fails closed.
- `checkSchema` independently enforces lowercase UUID `rollup.runId`; malformed run identity also produces the database failure because runtag derivation is impossible.
- The first-12-char runtag truncation is not a uniqueness proof over all UUIDs, but it is exactly the generator contract specified by the CTO ruling; this review does not widen that contract.
- Legacy names remain valid only in pre-binding rehearsal harness contexts where that machinery explicitly admits them. They are correctly invalid for binding rollup validation.

## Residual boundaries

No patch-level residual found. This PASS is conditional on:

1. second independent exact-bytes PASS;
2. composed exact-tree dual pre-landing PASS;
3. exact heavy validation at the final batch commit;
4. no substitution of superseded v1 artifact `641e850102e1a64a7046b642222a89721bde079b0b377ee770611f9b19a1e025`.

Patch reversed after review. No product, validation, scanner, migration, fixture, or harness bytes were landed by Pluto.
