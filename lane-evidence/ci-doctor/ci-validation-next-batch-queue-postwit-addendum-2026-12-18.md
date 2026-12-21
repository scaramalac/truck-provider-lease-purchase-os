# CI Doctor — validation batch queue post-WIT addendum (2026-12-18)

Lane: ci-doctor. Additive queue-routing evidence only; no batch inclusion, landing, certification, or run-2 authorization.

## Queue-shape correction

The compact CI-gate schema-v3 chain is now an **ordered quadruple**, not the ordered triple described in earlier queue evidence:

1. implementation v1 — sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
2. post-review hardening v1 — sha256 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`
3. posix quoting corrective v1 — sha256 `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`
4. post-WIT control-renumber corrective v1 — sha256 `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366`

Evidence: `lane-evidence/ci-doctor/cigate-schema-v3-postwit-control-renumber-2026-12-18.md`.

At canon `778fd11714352a03a44c3a47c562441416576063`, all four patches apply sequentially in a temporary index with exit `0`; the composed positive-controls blob is `f853ab330f2f71674e073fbb24a2dceace085ab8`; focused validation is 100/100 vitest, tsc exit 0, eslint exit 0, and 51/51 freeze-member controls.

## Newly mechanical queue rule: apply-exit-zero is not enough

The post-WIT collision was invisible to git apply: implementation v1 applied cleanly while producing duplicate control IDs `FM-C36..FM-C39`. Batch prelanding review must therefore include semantic post-composition checks in addition to patch application, at minimum:

```text
control\('(FM-C\d+)' identifiers must be unique in positive-controls-journal-producer.mjs
```

The fourth patch adds FM-C51 as the in-suite regression oracle. Until the chain lands, independent reviewers should reproduce the duplicate scan mechanically after composition rather than relying only on `git apply` exit statuses.

## Active instability warning — WIT-R1..R4

Arman's `258d912f` adversarial re-review fails the current WIT repair for binding reliance (`WIT-R1..WIT-R4`): git measurement environment inheritance, dotenv spawn-time overclaim/race, missing checkout-pin binding, and unresolved ignored-residue whitelist semantics. Atlas's re-repair may touch `positive-controls-journal-producer.mjs` again.

Therefore the schema-v3 quadruple is valid queue state **only for the currently reviewed WIT bytes**. Before any batch landing:

1. wait for final WIT-R repair bytes or verify that they do not touch the positive-control surface;
2. re-run sequential application of all four schema-v3 patches at the then-current canon;
3. re-run the semantic control-ID uniqueness scan;
4. if either fails, CI Doctor should issue a small rebase corrective rather than consolidate the chain, unless drift becomes large enough that consolidation is genuinely cheaper to review.

This is not a request to delay the WIT repair; witness correctness is the binding-run critical path. It is a warning that schema-v3 patch composition must be re-measured against final witness bytes.

## Non-overlap note — posix cmdline repair

Atlas's posix cmdline emitter repair (`5efe57a3`) touched `emit-environment-attestation.mjs` and `positive-controls-env-attestation.mjs`, not the schema-v3 target files. It does not create another schema-v3 composition collision. The operator feasibility completion (`05755aab`) is absorbed as green feasibility evidence, but run-2 remains gated on the fresh independent non-operator verification cycle after final WIT bytes.

## Migration-list health probe

Current canon probe:

```text
node scripts/sync-migration-list.mjs --check
exit 0
sync-migration-list: dynamic reconciliation conformant (244 migrations)
manifest sha256 aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
```

## Boundaries

No product, validation, harness, scanner, test, documentation, or certification bytes are landed by this addendum. The immutable run-1 oversize artifact still requires CTO object-level disposition. CIG-004 semantics remain a separate CTO-blocked implementation question. No run-2 unblock is expressed or implied.
