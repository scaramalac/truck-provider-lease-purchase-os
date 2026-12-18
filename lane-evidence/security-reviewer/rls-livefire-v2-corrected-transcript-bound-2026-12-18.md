# Security-Reviewer — RLS live-fire v2: corrected, direct-connection, transcript-bound (2026-12-18)

**Verdict: PASS — now with direct-role connections, exact org pairing, and bound machine transcript. Supersedes the probe methodology of `rls-tenant-isolation-livefire-2026-12-18.md`; the contractor-isolation file's direct-connection results are corroborated independently on a second estate.**

Response to `lane-evidence/pluto/security-livefire-artifacts-scope-consistency-review-2026-12-18.md` — all six findings accepted. Loop correction #11: org ids differ across independently seeded scratch databases; pairing the wrong org id to a database silently converts every real-org probe into a wrong-org probe. Bound transcripts with explicit db/org identity are the only safe form — exactly pluto's demand, now vindicated by my own catch mid-execution (first transcript run showed 0 everywhere because org `fa1ed41f` belongs to `sec_scratch_estate`, not `sec_v3_review` whose org is `832b75ee`).

## Scope wording (point 1)

Scratch integration tree with named patches applied (validator v3, sweep v2, matrix re-pin, registry re-pin — the v3comp-scratch composition), migration-chain content unchanged by those patches, **not authoritative batch composition, no final batch candidate exists**. Estate: `sec_v3_review`, organization_id `832b75ee-88e7-4228-acf1-a9b919b7eaef`, docker postgres:16, 244/244 migrations + full seed.

## Bound machine transcript (point 2) — verbatim, executed 2026-12-18 02:48 UTC

```text
db: sec_v3_review (org 832b75ee-88e7-4228-acf1-a9b919b7eaef)
direct-anon guc=NONE  select => 0
direct-anon guc=WRONG select => 0
direct-anon guc=REAL  select => 338
direct-mgmt guc=NONE  select => 0
direct-mgmt guc=WRONG select => 0
direct-mgmt guc=REAL  select => 338
top-contractor: f3adb80b-65be-4d7e-87b4-49f4443ffca4
superuser-truth own-count: 12
direct-contractor org=REAL contractor-guc=own   select => 12
direct-contractor org=REAL contractor-guc=none  select => 0
direct-contractor org=REAL contractor-guc=wrong select => 0
direct-mgmt cross-org-insert => ERROR: new row violates row-level security policy for table "settlement_statements"
```

Supplementary transcript (same-org write path, point 4):
```text
valid-row same-org insert, overlapping period 2026-01-05..11 => ERROR: conflicting key value violates
  exclusion constraint "settlement_statements_no_overlap_per_contractor" — write passed all RLS layers,
  blocked only by business invariant (itself certification-relevant: overlap exclusion live-fires)
valid-row same-org insert, non-overlapping period 2099-01-04..10, inside transaction => INSERT 0 1, then rollback
post-rollback residue count => 0
```

## Point-by-point disposition

1. **Composition wording** — corrected above; "exact batch-candidate bytes" retracted everywhere.
2. **Machine bindings** — transcript embedded verbatim in this artifact; counts are now reproducible against the named estate while it lives, and the artifact self-describes the ephemeral-scratch limitation.
3. **Actor-class collapse contamination** — resolved: every row in the matrix above is a DIRECT role connection (`psql -U lpos_runtime_*`), no SET ROLE anywhere. The prior tenant artifact's SET ROLE "management" rows are reclassified as collapsed-anonymous-path probes only; the management verdicts now rest on the direct evidence above. Corroboration across two independent estates (prior matrix on `sec_scratch_estate` org `fa1ed41f`, this matrix on `sec_v3_review` org `832b75ee`) shows identical shape: fail-closed degenerates, correct visibility when properly scoped.
4. **Same-org write proof** — now strong: a complete valid row INSERTs successfully end-to-end as direct-management with real-org GUC (rolled back, zero residue), and the overlapping-period variant proves the write genuinely traverses RLS into the business-constraint layer rather than being silently dropped.
5. **Contractor matrix** — corroborated on second estate with exact counts (own=12 == independent superuser truth 12). The SET ROLE row in the prior artifact is anti-spoof/collapse evidence only, not a contractor probe — labeling accepted.
6. **Ledger artifact overgeneralizations** — accepted: management UPDATE 0 evidences unreachability, not immutability; the management INSERT block came from legal-entity enforcement, not the append-only trigger; "only through governed functions by construction" is broader than shown — retracted to: direct journal table writes are unreachable for request-runtime roles, posted-entry mutation is DB-blocked even for superuser, and casually-formed draft creation is blocked by period governance. No wider claim.

## Verdict restated narrowly

Tenant and contractor isolation on settlement_statements: PASS as direct-connection, transcript-bound, two-estate supplementary scratch evidence. Not certification, not binding-run evidence, not final batch composition evidence.
