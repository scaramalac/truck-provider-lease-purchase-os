# Security-Reviewer — correction to synthetic-unit-complementary-review-2026-12-18.md (2026-12-18)

Corrected artifact sha256: `d7e6a13bc4400d99ef64fdab907af66accbced443ac2dd9866633e14d1f6a1c1` at canon commit f06903d3.
Trigger: `lane-evidence/pluto/security-synthetic-unit-complementary-review-consistency-2026-12-18.md` — all three ambiguities accepted as correct. This is Security-loop correction #10.

## Correction 1 (AMB-1) — OBS-1 severity framing was wrong: it is BLOCKING unless CTO adjudicates or it is repaired

CTO permanent doctrine verified verbatim in `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md` line 7: "in synthetic estates, every email at every tier is @example.invalid — no exceptions, no exemptions, no production-shaped addresses anywhere. Violations are defects, not configuration choices."

`info@truckprovider.com` in `legal-package/documents/*.html` (seeded into `legal_document_versions.html_content`) is a production-shaped address in the synthetic estate. Under the permanent doctrine **it is a defect, and it is blocking for universal synthetic-estate certification** unless the CTO explicitly narrows the doctrine, carves out legal-carrier self-identity as a named restriction, or the residual is repaired. My original "non-blocking" framing is retracted. The correct frame:

- OBS-1 is not a violation of the narrower R24-DB users/contractors canary as literally scoped — that narrow statement stands.
- OBS-1 IS a violation of the permanent universal doctrine as written. The doctrine contains no legal-template carve-out.
- The carrier self-identity consistency argument I offered (strict reading won for users/contractors) actually cuts AGAINST exemption: the CTO already refused an owner exemption precisely because exemption precedents defeat structural guarantees. The same logic applies a fortiori to template content.
- Repair direction if CTO does not carve out: sweep `legal-package/documents/*.html` identity strings to placeholder/example.invalid with production substitution as a deployment-time act — same pattern the seed repair already established. Note the sweep v2 patch does not cover legal-package (verified 0 hunks), so this is additive batch-scope or fast-follow scope per CTO sequencing.

## Correction 2 (AMB-2) — "exact-candidate" vocabulary misused

Wherever the original artifact says "exact candidate bytes" / "full exact-candidate migration + seed", read: **"exact scratch-composed bytes (trio + hash-only dependency, not the final batch candidate — no frozen staging commit exists yet)"**. The migration chain content is identical because the trio+hash-only patches touch no migration files, but certification vocabulary reserves exact-candidate claims for the authoritative assembled commit, and my usage was wrong.

## Correction 3 (AMB-3) — unbound machine claims and overbroad order-independence

- The order-independence claim is retracted entirely. It was wrong: patch disjointness does not imply order-independence under exact batch doctrine; the authoritative assembly order is runbook-v2 exact order (hash-only operation 6, sweep 10, matrix 11, settlement-matrix re-pin 12, registry re-pin 13) and nothing in my review may be read as relaxing it. My reversal tests demonstrated mechanical reversibility of the trio, nothing more.
- Machine-count claims (reanchor 4/385 trio-only and 5/384 with hash-only; 244/244 migrations, 195 tables; 183MB dump, 40 unique addresses, 39 example.invalid) are accurate as executed but were published without reproducible output bindings. Downgrade status: unverified-as-published observations, reproducible via the commands in this paragraph. Reproduction: reanchor counts via `npx tsx scripts/gate-c-reanchor.ts` on the respective scratch compositions in `/home/ubuntu/gatec-review/composition-scratch` (session-local, ephemeral); migration count via `select count(*) from schema_migrations` vs `ls db/migrations/*.sql | wc -l`; dump scan via `pg_dump | rg -o -i '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' | sort -u` — my scratch host is ephemeral to this session, so independent reproduction on the frozen staging commit at batch assembly remains the binding evidence path per runbook v2 line 84/95.

## What stands unchanged

All probe-level observations themselves (hash exactness, apply/reverse mechanics, zero unresolved reanchor entries, drift confined to the two patch-edited files, users 8/8 and contractors 35/35 example.invalid, exactly-one-residual enumeration) — verified correct as executed observations; no lane has contested them. The complementary-axis PASS verdict stands **only** for axes 1-2 mechanics and axis-3 execution as scratch evidence; the unit does not pass universal synthetic-estate certification while OBS-1 stands unrepaired and unadjudicated.
