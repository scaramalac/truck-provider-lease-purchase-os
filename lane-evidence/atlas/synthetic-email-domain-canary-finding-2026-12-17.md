# ATLAS — synthetic-email-domain canary inconsistency finding (2026-12-17)

Surfaced by the first live member-producer smoke (produce-freeze-members.mjs) against the provisioned freeze db lease_purchase_os_rc_7f33a19f.

## Finding

The R24-DB validator canary `syntheticEmailDomainOnly` requires every user/contractor email to be on the reserved `@example.invalid` domain. The canon seed (`scripts/seed.ts:107`) creates the owner user as `info@truckprovider.com` — a non-example.invalid address:

```
users: 8 rows, 7 @example.invalid
non-conforming: info@truckprovider.com (active) — seed.ts line 107, 'Vlad Ursu', owner
contractors: 35 rows, all synthetic=true, all @example.invalid — clean
```

Consequence: a canon-seeded freeze database can NEVER pass R24-DB as written — the canary is structurally red before execution begins. One of the two canon artifacts is wrong:

1. **seed defect reading**: doctrine (synthetic-data-governance) is that synthetic data never represents real-contactable identities; truckprovider.com is a registrable real domain, not a reserved one — the owner user should be `synthetic.owner@example.invalid` (or the equivalent) like every other actor.
2. **canary defect reading**: the carrier's own identity legitimately uses the carrier domain and the canary should exempt exactly the owner operator identity explicitly enumerated.

Atlas takes no position on which — this is a seed/doctrine adjudication for CTO (with product-engineer input on what breaks if the owner email changes: login identity, MFA enrollment, attestation credentials). What is mechanically certain: they cannot both stay as-is, or every binding run fails R24-DB regardless of execution quality.

## Member-producer smoke results (machinery validation, non-binding)

Live against the stale freeze db (241 rows; repo now 244 — missing=3 reported honestly, exactly the post-provisioning migrations 0246-0248):

- all 6 members produced; hashes recompute clean (mismatched=0 after CRLF repair)
- CRLF defect found+fixed: windows psql CRLF record separators corrupted every hash comparison (240/241 false mismatches) — machine truth must never depend on platform line endings
- contractor query repaired to real schema (contractors.synthetic flag, email on contractors/users not contractor_users)
- pin-mismatch refusal verified (off-pin checkout aborts); journal-contract refusal verified

Tooling: lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs
