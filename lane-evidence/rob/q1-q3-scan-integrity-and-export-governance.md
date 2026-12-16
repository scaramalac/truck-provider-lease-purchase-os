# ROB — Q1 scan-integrity + Q3 export-governance verification

Verifier: cumbersome-fluorine (Rob), verification lane
Subject: `devin/phase11-ancillary-election-consent` @ `a48b6cf49c8a0ad52cdc0c0e3fefba3caf42f71e`
Clone: `C:\Users\scara\lane-work\rob` (fresh full clone, evidence commits only)

## Q1 — Scan-integrity verification

### Gate-C scanner rerun (independent, outside-worktree replication)

The canonical wrapper (`npx tsx scripts/generate-gate-c-scan-artifact.ts`) fails on
Windows with `spawnSync npx ENOENT` — `spawnSync` cannot resolve the `npx` shell
shim without `shell:true` (Node >= 20.12.2 bat/cmd restriction). The outside-scan
wrapper is POSIX-dependent. Verified this is a **portability gap in the wrapper,
not a scan defect**: I replicated its exact semantics (detached clean worktree at
tip, scanner copied outside scanned tree, node_modules junction, two independent
`--scan-core` runs, canonical-JSON byte-identical check, artifact assembly +
payload hash) via `lane-evidence/rob/tooling/_scan-driver.mjs`.

Result on `a48b6cf` (baseline `e85ce626`, impl-commit `a48b6cf`, pinned clean worktree):

| field | value |
|---|---|
| violations | **0** |
| byte_identical (2 runs) | true |
| physically_unproven target rows | 0 |
| unresolved query rows | 52 (all registered) |
| exact-target rows | 252 |
| scanned files | 342 |
| registry entries | 321 |
| externally_pending | [] — empty |
| escalation_residual | gatec-011, -012, -014, -015, -016, -027 (registered residuals) |
| positive controls | pass |
| stage / final_closure_ready | closure-candidate / true |
| artifact_payload_sha256 | `29cf4edd30285de16c05d8d5a8ecbfe751dae182be92ee69940b99eb50c457cb` |

Artifact: `lane-evidence/rob/gate-c-tip-scan-a48b6cf.json`

Note: the committed `docs/evidence/gate-c-final-zero-count-scan.json` pins
implementation commit `4db5d7ed` (the scanner's own commit tree). This run is
**new evidence** covering the integrated tip — it does not contradict or amend
the committed artifact.

### Byte-integrity sweep (BOM class)

`lane-evidence/rob/tooling/_bom-sweep.mjs` scanned all 1008 tracked files for
`EF BB BF` (U+FEFF) bytes at any offset: **zero hits in source/text files**; 5
coincidental byte-triples inside PNG binary payloads (`docs/ui-inventory/**`) —
binary data, not BOMs.

`git fsck --strict` on the pushed objects: **clean**, no dangling/corrupt objects.

### Other gate commands

| check | result |
|---|---|
| `scan:secrets` | PASS — 1008 tracked files inspected |
| `validate:legal` | PASS — 49 documents, 185 decision rows, execution blockers intact |
| `verify:audit-chain` | PASS — 4724 chained events, 182 org scopes |
| `export:public` | PASS — allowlist empty, nothing approved |

## Q3 — Export-governance verification

Mechanism (`scripts/export-public-allowlist.ts`): allowlist-driven copy; each
entry requires `source`, `target`, `approvalReference`; boundary check refuses
paths outside root/`dist/public-export`; `forbidden` regex refuses sensitive
paths on both source and target.

Verified live:

- `public-export.allowlist.json` in canonical tree = `[]` — **nothing approved**. ✓
- Empty allowlist → script exits "nothing approved for export", writes nothing. ✓
- Boundary refusal works: target `../../outside.json` → `export paths must stay within approved boundaries`. ✓
- Sensitive refusal works for covered shapes: source `.env` → refused. ✓

### FINDING F-1 (low severity — defense-in-depth gap, no active exposure)

The `forbidden` regex under-blocks. Alternative group
`(?:\.env|...|db\/|lib\/|app\/|scripts\/)` requires the following `(?:\/|$)` —
so `lib/`, `app/`, `scripts/`, `db/` alternatives consume the trailing slash and
only match a bare `lib/` segment or `lib//`; `lib/db.ts`, `app/x.ts`,
`scripts/x.ts`, `db/migrations/9999_test.sql` all **escape** the sensitive-path
refusal. Verified live: both `lib/db.ts` and `db/migrations/9999_test.sql`
exported when allowlisted. Plural `migrations/` likewise escapes singular
`migration`, and `.env.production`/`.env.local` escape `\.env(?:\/|$)`.

Mitigations that keep this non-exploitable today: export requires an explicit
allowlist entry **with** `approvalReference`, and the allowlist is empty — no
path reaches the copy loop without human approval. Still, the second-layer guard
does not cover the repo's actual sensitive roots (`lib/`, `db/migrations/`,
`app/`, `scripts/`).

Suggested tighten:
`/(?:^|\/)(?:\.env(?:\.|\/|$)|control-docs|docs\/legal|security|secrets?|internal|migrations?|db|lib|app|scripts)(?:\/|$)/i`
plus retain the keyword group. Happy to file/patch if directed — posture is
read-only unless assigned.

## Tooling integrity notes

1. `spawnSync npx ENOENT` on Windows (wrapper-only; `--scan-core` portable).
   Consider `shell: true` or invoking `tsx` via `node node_modules/tsx/dist/cli.mjs`.
2. Scanner implementation files hash-covered via `scanner_revision_sha256`
   (self-hashing intact — my outside-copy produced identical core output).
