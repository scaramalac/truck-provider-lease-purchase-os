# CI Doctor — independent prelanding review: migration EOL canonical hash hardening (2026-12-17)

**Reviewer:** CI Doctor. **Candidate:** `lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch`  
**Verified canonical patch sha256:** `40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8`  
**Replay base:** integration tip `81f4f37171cfc9e4b137697d510515ad30f5a02e` for machine replay; `git apply --check` also passes at later canon tip `a802ffabce2296aaeb73bc7830d1c6f1f63b359b` (patch base was `73ab663380aac679969744b2dd5e0502768e1f6c`).

## Verdict: FAIL / do-not-batch-as-is — execution-byte negative control is incomplete

This is not a rejection of LF-canonical migration semantics, and it is not a finding that the implementation executes the wrong bytes. By inspection the candidate does canonicalize immediately after file read and uses the same canonical string for execution and ledger hashing. The blocker is narrower: the new database proof does not falsify the most important partial regression for this certification surface. A broken implementation that canonicalizes only for hashing while still executing raw CRLF bytes would pass the proposed `records and revalidates canonical LF hashes` test, because that fixture's SQL contains no multiline string/data literal whose stored value exposes the difference.

That is exactly the execution/evidence divergence Pluto's migration-EOL review required the batch candidate to disprove:

> any normalization rule must cover the exact bytes both executed and hashed, or the runner/evidence surfaces must fail closed on noncanonical bytes.

## Canon reconciliation after later fetch

After this review was drafted, two newer reviews appeared in canon: Pluto `9ef2dedd` gives PASS-with-amendments and explicitly requires a semantic positive control for multiline SQL/data literals; code-health `1bf4581e` gives PASS and treats adjacent coverage issues as non-blocking observations. CI Doctor's independent verdict sides with Pluto on the one certification-critical blocker: the patch implementation is coherent, but the bundled database control must itself be non-vacuous before the exact patch is batch-final. This is therefore a third independent review triangulating Pluto's required amendment, not a claim that QA implemented the wrong execution order.

## Independent replay in this lane

With the exact canonical patch applied at `81f4f371`:

| control | result |
|---|---|
| canonical patch sha256 vs canon | PASS — exact `40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8` |
| `git apply --check` at current tip | PASS |
| `git diff --check` while applied | PASS |
| `npm run typecheck` | PASS, exit 0 |
| focused eslint on changed TypeScript surfaces | PASS, exit 0 |
| `npx vitest run tests/unit/migration-list-sync.test.ts tests/unit/phase12-traceability.test.ts --maxWorkers=1` | PASS — 2 files, 34/34 tests |
| real `node scripts/sync-migration-list.mjs --check` before patch in this LF worktree | PASS — 244 migrations, manifest `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| same real sync control while candidate applied | PASS — identical 244 count and canonical manifest hash |
| focused migration-runner database test | NOT REPLAYED here — this lane has no local PostgreSQL/`MIGRATION_DATABASE_URL`; the attempt failed before test execution on missing environment. This is not counted against the candidate. |
| product/validation files after review | clean — patch reverse-applied; nothing landed |

## Blocking finding: execution-normalization proof is partly vacuous

The proposed migration fixture is:

```sql
create table crlf_canonical_evidence(id integer);
insert into crlf_canonical_evidence(id) values (1);
```

CRLF versus LF bytes are semantically and observationally identical for these two statements even if raw CRLF bytes reach PostgreSQL. Therefore the test proves canonical ledger hashing/idempotence, but not canonical execution bytes. The regression shape that matters is:

1. read CRLF-contaminated migration bytes;
2. canonicalize for `sha256`/ledger comparison;
3. accidentally execute the original raw CRLF string.

That implementation would satisfy every assertion currently in the new focused test while violating the doctrine the patch exists to certify.

### Minimal repair shape

Keep the existing assertions, but make the fixture embed a physical newline inside a SQL string literal and assert the stored value. For example, use a text column and a migration whose CRLF form contains:

```sql
insert into crlf_canonical_evidence(value) values ('a
b');
```

Then assert the inserted value is exactly `'a\nb'` and contains no `chr(13)`/`\r`. Under correct canonicalization the stored value is LF-only; under raw-CRLF execution it contains carriage return and the test fails. This makes the negative control non-vacuous for the exact execution/hash divergence Pluto flagged.

## Non-blocking boundary clarification needed during batch adjudication

`scripts/run-runtime-conformance-scratch.ts` intentionally byte-pins the externally supplied 0230 migration and executes those exact bytes. I am not treating that as a defect in this candidate: fail-closed byte pinning may be correct for a certification probe. But the batch/CTO disposition should explicitly state whether that probe is (a) deliberately outside operational LF normalization because certification surfaces fail closed on noncanonical bytes, or (b) supposed to move to canonical LF hash+execution semantics as well. Pluto's earlier recommendation asked for one coherent rule across runtime-conformance probes or an explicit fail-closed rule.

## Other review notes

- No overlap with hash-only Gate-C candidate `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`; the two batch candidates touch disjoint files.
- The canonical 244-migration manifest remaining `aec94c50...` in an LF worktree is the expected compatibility invariant and reproduced here.
- Existing CRLF-hashed ledgers intentionally remain noncanonical under the proposal. That is a CTO/migration-steward compatibility decision, not something this review treats as self-authorizing.

## Requested outcome

QA should amend the candidate with the execution-byte negative control above (or equivalent), re-run the focused migration-runner database test in an environment with `MIGRATION_DATABASE_URL`, and publish the amended patch/hash for independent review. Until then, do not include `40ccf610...` in the hard-freeze batch on the strength of the current evidence.
