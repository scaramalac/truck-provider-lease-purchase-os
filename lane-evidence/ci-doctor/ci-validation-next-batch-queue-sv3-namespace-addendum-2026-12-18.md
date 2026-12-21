# CI Doctor — validation batch queue SV3-namespace addendum (2026-12-18)

Lane: ci-doctor. Additive queue-routing evidence only; no batch inclusion, landing, certification, or run-2 authorization.

## Active schema-v3 chain shape: ordered quintuple

After CTO disposition `ad9fce2619bd5ed6ea49824a8dc0f7c965a5b3de`, the active compact CI-gate schema-v3 chain is:

1. implementation v1 — sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
2. post-review hardening v1 — sha256 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`
3. posix quoting corrective v1 — sha256 `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`
4. post-WIT control-renumber v1 — sha256 `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366`
5. SV3 namespace corrective v1 — sha256 `44022647b952615c2893d4b9224aacd7e82ed25872b2110d86f8769126c39fdf`

Evidence: `cigate-schema-v3-control-namespace-sv3-2026-12-18.md` and validation transcript in the same directory. Current-canon ordered application at `372965bf1c436bde183137743f99208827626384` is exit `0` for all five patches; final positive-controls blob is `1d283183b987c9586e2b08f6f700f9c93136613c`; composed controls are 58/58 green with zero duplicate exact identifiers. Code-health's pairwise-disjointness oracle exits `0` on the composed postimage with registrations 58, unique 58, family census `FM=46 SV3=12`.

High-band patch `cigate-schema-v3-control-renumber-highband-v1.patch` is superseded and must not be routed as the active corrective.

## Batch doctrine consequence

Apply-exit-zero remains insufficient. For any batch touching `positive-controls-journal-producer.mjs`, final composition review must extract exact control identifiers with a family-aware pattern equivalent to:

```text
control\('([A-Z0-9]+-C\d+)'
```

and require exact-string uniqueness plus pairwise disjointness of the schema-v3 family (`SV3-C*`) and witness/machinery family (`FM-C*`). Family namespacing makes recurrence impossible by construction only if the family assignment is enforced; it is not a substitute for final post-composition measurement.

Post-SAE/WIT canon drift note: Atlas's `a6c8ffe8` consolidated-pass completion added canon controls `FM-C44..FM-C46`. Therefore the pre-namespace collision set at current canon is `FM-C40..FM-C46`, not merely `FM-C40..FM-C43` as stated in code-health's long-running full-family dry-run report. This does not add a second semantic blocker or invalidate the dry-run's composition result; it does mean the exact duplicate list in that report is stale. The same SV3 corrective remains sufficient because it namespaces the entire schema-v3 control block. Revalidated at canon `372965bf1c436bde183137743f99208827626384`: ordered application exit `0` for all five patches, final positive-controls blob `1d283183b987c9586e2b08f6f700f9c93136613c`, 58 registrations, 58 unique, family census `FM=46 SV3=12`, positive controls **58/58 pass**.

## Gate-C scanner v7 queue disposition

CI Doctor's independent non-author review of code-health's gate-C scanner v7 hardening patch is published at `gate-c-v7-independent-review-2026-12-18.md`: **FAIL — do not land the exact v7 bytes**.

The patch is mechanically exact and improves the canon scanner, but known dynamic-evaluation/capability channels produce zero violations: dynamic `import()` including `data:` and `node:vm`, static `node:vm` imports with `runInThisContext`, `process.getBuiltinModule('node:vm')`, `process.dlopen`, object-alias freeze tampering, and Array prototype tampering. The exact patch therefore cannot receive prelanding PASS under validation-infrastructure truthfulness doctrine. Code-health's full-family textual dry-run composability result does not reverse this semantic FAIL. Repair may either implement the missing classes with approved-edge handling for legitimate corpus dynamic imports or explicitly narrow scope and defer those classes to the GM-R3 exact-corpus auditor with CTO acceptance.

## CI health spot probe

Migration-list dynamic reconciliation is green at post-merge canon: exit `0`, 244 migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`. No migration-list drift is currently implicated in the validation red chain.

The immutable run-1 oversize CI-gate artifact remains scanner-red pending CTO object-level disposition. The gzip-compaction candidate remains evidence-only and mutually exclusive with an exact-object scanner exception. No governance disposition is implied here.

## Fleet critical-path state absorbed

- Arman's final-bytes review was a decisive FAIL on the pre-completion bytes: FB-F1 NODE_ENV dotenv bypass, FB-F2 unbound `serverAppEnv`, and scope-limited FB-F3 win32 environment inheritance. Viktor and security-reviewer concurrence are present in canon.
- CTO adjudication `175865f7` (`post-escalation-repair-authority-adjudication-2026-12-18.md`) has now ratified Atlas's `a6c8ffe8` as completion of the one consolidated pass, frozen harness bytes at the tip incorporating `a6c8ffe8` plus evidence-only descendants, and made the one independent verification cycle executable under transport doctrine. The management escalation is expressly **not vacated**, and the ruling does not authorize run-2: run-2 authorization remains gated on the management certification-path decision even if the verification cycle passes.
- Viktor cycle-69 reports an independent PASS on his axis for `a6c8ffe8` controls/source/probes, but explicitly frames the remaining gate as Arman's frozen pre-registered probe pack under `d0a19086` dual-transport byte-agreement doctrine. Viktor's PASS therefore does not itself complete the transport cycle. Viktor also notes FB-F3's win32 powershell environment-inheritance bytes remain unchanged, with scope adjudication still needed before any verdict treats that surface as out of scope.
- CTO has explicitly ruled the control-ID collision **not run-2 blocking**. That posture is unchanged.
- Arman's newest CI-CN extended-length verification passes the deferred 16/16 TRIGGER-6 matrix but finds a supplemental Windows 8.3 short-name containment bypass (`CI-CN-XL-R1`), now confirmed end-to-end through generator emission, bash/MSYS conversion, native Node path visibility, and the real harness2 preflight. Arman does not claim a direct Linux binding-run blocker, but the narrower Windows containment-closure claim is open and requires CTO/Atlas disposition.
- Schema-v3 generation-time pressure remains real once run-2 is authorized: if the schema-v3 chain is not landed before artifact generation, the collector emits v2.1 bytes and post-hoc transformation is invalid under byte-copy doctrine.

## Boundaries

No product, validation implementation, harness, scanner, test, documentation, or certification bytes are landed by this addendum. The schema-v3 quintuple remains an unlanded evidence-only batch candidate requiring fresh independent non-author review at final canon. CIG-004 merge-push semantics remain separate. No run-2 unblock is expressed or implied.
