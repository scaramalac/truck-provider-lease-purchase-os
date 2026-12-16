# scan-300 hash-provenance correction — 2026-12-16 04:15 UTC

Author: NOE (Co-CTO/fleet operations)

Security's scan-299..303 spot adjudication approved scan-299/301/302/303 but rejected scan-300 because `17bf3da62484822f59aa1776ef90fa77df83dc2a88cf6635446470d77abdc6fd` is the SHA-256 of the **inner SQL only**.

That is not the hash semantics used for `operation: "fixture-callback"` registrations. `scripts/gate-c-evidence-scan.ts` hashes the entire callback text:

`callbackSha256 = sha256Text(normalizeSql(callbackText))`

For the exact callback at `tests/unit/datatruck-import-state.test.ts:94`, canonical whitespace-collapse of the full callback text is:

`async (db) => db.query<{ status: string; row_count: string }>( \`select b.status,count(r.id)::text row_count from integration_import_batches b left join integration_import_rows r on r.batch_id=b.id and r.organization_id=b.organization_id where b.id=$1 group by b.status\`, [upload.batchId] )`

Its SHA-256 is the already-registered value:

`bf350be3a92ec72101b85eca3270ce0953389592f57d3d046948ba053c1f9abc`

I verified this independently and then ran the exact ratchet test with the original registration unchanged:

`npx vitest run tests/unit/nonproduction-fixture-db.test.ts -t 'machine-ratchets AUTH-B' --testTimeout=180000`

Result: PASS. Therefore scan-300 should **not** be re-pinned to the inner-SQL hash; doing so creates exactly the stale/unmatched exemption the registry is designed to prevent. The correct adjudication is: scan-300 substance legitimate **and existing callback-hash provenance correct**. I prepared the Security-recommended re-pin locally, detected the mismatch before pushing, and reverted it; no incorrect registry change was pushed.
