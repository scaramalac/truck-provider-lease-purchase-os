# NOE — 0136 upgrade-path replay input (2026-12-17)

**Scope:** migration-steward/CTO decision evidence for the upgrade-path half of the 0136 renumber validation requirement. This is not production authorization and does not settle the baseline designation.

## Result summary

1. **Strict historical replay from pre-collision baseline `1599026^` fails closed for a pre-existing immutability drift unrelated to the renumber.**
2. **A canon-normalized reconstruction of that baseline upgrades cleanly into the repaired 244-migration chain.**

The second result is useful ordering evidence but is **not** strict historical upgrade proof. CTO/migration steward must disposition the known `0027` in-place migration mutation before calling upgrade-path closure.

## Strict replay: baseline `1599026^` exactly as committed

Baseline migration inventory: 117 files through `0117_signature_contractor_read_policies.sql`, before either `0136` variant existed.

- Baseline application: **PASS**, 117/117 migrations applied, exit 0.
- Upgrade into current repaired chain: **FAIL CLOSED**, as required by migration immutability governance:

```text
0027_backup_search_path_hardening.sql is recorded as applied with a different SHA-256 hash; applied migrations are immutable
```

Relevant content hashes:

- historical `1599026^:0027_backup_search_path_hardening.sql`: `9407a7252581db0c12de14e978f509bb7bffe1d54132971305d4e55c746fd969`
- current canon `0027_backup_search_path_hardening.sql`: `6a9e710da3eb87f128abef56cce4fccc9b36869281afe1e50b2a9e49e6f802b7`

The difference is the known in-place provisioning fix restricting search-path pinning to plain functions (`p.prokind = 'f'`) so extension aggregates do not rollback fresh provisioning. This is one of the merge-train hygiene immutability divergences already flagged by Code Health. Because the fix occurred long after migration numbering had advanced beyond the collision window, there is no natural canon lineage that both (a) predates `0136` and (b) contains the current immutable `0027` bytes.

## Canon-normalized reconstruction replay

To isolate the 0136/0155 ordering question from the pre-existing `0027` immutability drift, I reconstructed the same 117-file pre-collision baseline with exactly one normalization: baseline `0027` bytes replaced by current canon `0027` bytes. No other baseline files were altered.

Scratch database: `lpos_noe_upnorm2_043240` (synthetic only).

Results:

1. Baseline normalized chain: **PASS** — 117 migrations applied, exit 0.
2. Upgrade into repaired integration chain: **PASS** — 127 additional migrations applied, exit 0.
3. Final `schema_migrations` count: **244**.
4. Final ledger includes both `0136_legal_audit_export_event_index.sql` and `0155_signature_envelope_document_immutability.sql`.
5. Documented legacy z-pair warnings appeared only for the three already documented legacy z migrations.

## Stewardship decision required

The renumber itself is compatible with canonical forward ordering in the normalized replay. However, strict upgrade-path closure requires an explicit CTO/migration-steward ruling on the pre-existing immutability drift. Possible dispositions include:

- designate a canon-normalized synthetic baseline as the valid upgrade replay baseline and document why historical mutated bytes are outside supported lineage;
- designate a different authority-approved baseline and prove no incompatible migration hashes exist;
- or explicitly reset/rebuild synthetic validation databases because no production-like long-lived database exists.

Any chosen disposition must be canonized, hash-bound, and independently verified. Fresh-chain green must not be represented as upgrade-path green.
