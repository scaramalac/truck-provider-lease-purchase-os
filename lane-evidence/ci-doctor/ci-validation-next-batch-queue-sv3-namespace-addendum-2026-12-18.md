# CI Doctor — validation batch queue SV3-namespace addendum (2026-12-18)

Lane: ci-doctor. Additive queue-routing evidence only; no batch inclusion, landing, certification, or run-2 authorization.

## Active schema-v3 chain shape: ordered quintuple

After CTO disposition `ad9fce2619bd5ed6ea49824a8dc0f7c965a5b3de`, the active compact CI-gate schema-v3 chain is:

1. implementation v1 — sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`
2. post-review hardening v1 — sha256 `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d`
3. posix quoting corrective v1 — sha256 `47ef492c660197b9725d6528c86bc83d0e93f1a34da16ae88a3506603274eb31`
4. post-WIT control-renumber v1 — sha256 `d44ef376064394782dd38e6bbcf0c8fa087f370029bee674291e7ce339e95366`
5. SV3 namespace corrective v1 — sha256 `44022647b952615c2893d4b9224aacd7e82ed25872b2110d86f8769126c39fdf`

Evidence: `cigate-schema-v3-control-namespace-sv3-2026-12-18.md` and validation transcript in the same directory. Ordered application at validation canon `fa082be17d921cb7500ee182a823141b39d45a91` is exit `0` for all five patches; final positive-controls blob is `3cd6f89ccca9b0d492bef9ececf6dd12cf059809`; composed controls are 55/55 green with zero duplicate exact identifiers. Code-health's pairwise-disjointness oracle exits `0` on the composed postimage with registrations 55, unique 55, family census `FM=43 SV3=12`.

High-band patch `cigate-schema-v3-control-renumber-highband-v1.patch` is superseded and must not be routed as the active corrective.

## Batch doctrine consequence

Apply-exit-zero remains insufficient. For any batch touching `positive-controls-journal-producer.mjs`, final composition review must extract exact control identifiers with a family-aware pattern equivalent to:

```text
control\('([A-Z0-9]+-C\d+)'
```

and require exact-string uniqueness plus pairwise disjointness of the schema-v3 family (`SV3-C*`) and witness/machinery family (`FM-C*`). Family namespacing makes recurrence impossible by construction only if the family assignment is enforced; it is not a substitute for final post-composition measurement.

## Gate-C scanner v7 queue disposition

CI Doctor's independent non-author review of code-health's gate-C scanner v7 hardening patch is published at `gate-c-v7-independent-review-2026-12-18.md`: **FAIL — do not land the exact v7 bytes**.

The patch is mechanically exact and improves the canon scanner, but known dynamic-evaluation/capability channels produce zero violations: dynamic `import()` including `data:` and `node:vm`, static `node:vm` imports with `runInThisContext`, `process.getBuiltinModule('node:vm')`, `process.dlopen`, object-alias freeze tampering, and Array prototype tampering. The exact patch therefore cannot receive prelanding PASS under validation-infrastructure truthfulness doctrine. Repair may either implement the missing classes with approved-edge handling for legitimate corpus dynamic imports or explicitly narrow scope and defer those classes to the GM-R3 exact-corpus auditor with CTO acceptance.

## CI health spot probe

Migration-list dynamic reconciliation is green at post-merge canon: exit `0`, 244 migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`. No migration-list drift is currently implicated in the validation red chain.

The immutable run-1 oversize CI-gate artifact remains scanner-red pending CTO object-level disposition. The gzip-compaction candidate remains evidence-only and mutually exclusive with an exact-object scanner exception. No governance disposition is implied here.

## Fleet critical-path state absorbed

- Arman's final-bytes review is a decisive FAIL: FB-F1 NODE_ENV dotenv bypass, FB-F2 unbound `serverAppEnv`, and scope-limited FB-F3 win32 environment inheritance.
- Viktor and security-reviewer concurrence are present in current canon.
- CTO has explicitly ruled the control-ID collision **not run-2 blocking**. Run-2 remains blocked only because the final witness byte set failed the pre-registered termination oracle and is now management-escalation evidence under the recursion bound.
- Arman's newest CI-CN extended-length verification passes the deferred 16/16 TRIGGER-6 matrix but finds a supplemental Windows 8.3 short-name containment bypass (`CI-CN-XL-R1`). Arman does not claim a direct Linux binding-run blocker, but the narrower Windows containment-closure claim is open and requires CTO/Atlas disposition.
- Schema-v3 generation-time pressure remains real once run-2 is authorized: if the schema-v3 chain is not landed before artifact generation, the collector emits v2.1 bytes and post-hoc transformation is invalid under byte-copy doctrine.

## Boundaries

No product, validation implementation, harness, scanner, test, documentation, or certification bytes are landed by this addendum. The schema-v3 quintuple remains an unlanded evidence-only batch candidate requiring fresh independent non-author review at final canon. CIG-004 merge-push semantics remain separate. No run-2 unblock is expressed or implied.
