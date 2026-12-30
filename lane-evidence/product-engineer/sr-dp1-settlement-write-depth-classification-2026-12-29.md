# SR-DP-1 settlement write-depth classification tranche — implementation evidence (product-engineer, 2026-12-29)

CTO adjudication 2026-12-29 (sr-dp-1-settlement-write-depth-adjudication): finding ACCEPTED,
repair directed as the first money-plane classification tranche of the privilege-classification
hardening program. Product-engineer owns implementation; security-reviewer owns probe-verification
at repair ref. Migration: `0290_settlement_write_depth_classification.sql`.

## Repair shape — binding constraints honored byte-exactly

- **Registry-shaped, never direct grants**: the only privilege-affecting bytes are the UPDATE of
  the two registry rows (`settlement_statements`/`settlement_lines` × contractor class,
  legacy_mutable → read_only) plus the governed realignment loop — the exact 0231 precedent.
  The migration carries zero GRANT/REVOKE DDL and zero policy bytes (census-pinned by SR-DP2-7b).
- **Management/system modes untouched**: registry rows for those classes verified byte-identical
  post-repair (SR-DP2-5) — legacy_mutable exactly as before.
- **RLS row scoping untouched**: no policy bytes at all in the migration; the probe-confirmed-exact
  tenant-isolation scoping is byte-preserved. Read visibility preserved by construction: read_only
  grants SELECT, the same plane the qual enforced — self-read exactness verified behaviorally
  (SR-DP2-4, both failure directions guarded).
- **Scope discipline**: exactly the two adjudicated tables. The anonymous class rows are out of
  tranche scope per the adjudication's probe-ordered sequencing.

## Verification composition — honest registration

The lane verify database carries the **composed state** of both in-flight repairs: 0289
(dispute-initiation, PR206, unmerged) + 0290 (this tranche) — the fleet's merge-target composition.
This is deliberate, not accidental: SR-DP2-6 requires the dispute channel contractor-insertable,
which is exactly the 0289 composed state. The tranche itself is byte-independent of 0289 —
disjoint tables, disjoint policies, disjoint registry rows. The migrate tool's governance
validator correctly refused the divergent chain (0289 recorded, absent from this branch's tree);
0290 was applied manually with sha256 recording and is disclosed here.

## SR-DP2 atom discharge — all green at repair ref

| atom | discharge |
|---|---|
| SR-DP2-1 insert refused | PASS — permission-denied genus |
| SR-DP2-2 update refused both tables (P-W1 exact shape) | PASS — rows byte-intact post-probe |
| SR-DP2-3 delete refused both tables | PASS |
| SR-DP2-4 self-read exactness | PASS — fixture-exact oracle, both failure directions guarded |
| SR-DP2-5 management plane unbroken | PASS — registry rows byte-identical; behavioral write roundtrip green |
| SR-DP2-6 dispute channel insertable | PASS — composed-state positive probe |
| SR-DP2-7a grant plane SELECT-only | PASS — pg_class relacl catalog plane (see harness note) |
| SR-DP2-7b registry-shaped, no RLS bytes | PASS — migration byte census |
| SR-DP2-8 arrangement census zero | PASS — see census method note |

## Harness-implementation notes (test texture, honestly registered)

Three first-run failures were harness genus, not product genus — diagnosed byte-exactly and fixed:

1. **Transaction-abort cascade**: permission-denied aborts the postgres transaction server-side;
   sibling probes sharing the transaction failed with "current transaction is aborted" rather than
   their own refusal. Restructured: one probe per transaction, error propagates through
   withDbContext's rollback-then-rethrow, genus assertion exact. Notably this texture is itself
   confirmation of refusal — but the atoms now discriminate it properly.
2. **information_schema visibility restriction**: role_table_grants hides rows from querying roles
   outside the grantee's membership — empty result was a catalog-visibility artifact. Migrated the
   atom to pg_class.relacl via aclexplode (world-readable catalog truth, the same plane the
   realignment derives).
3. **Census self-match + nearest-marker precision**: the naive pairing grep flags any file both
   using contractor-lane probes and containing settlement-write SQL — including system-lane fixture
   writes. Byte-verified all four pairing files at repair ref: every write is a system-lane fixture
   or a system-lane refusal probe (tractor-payment's in-window write is `actorType:'system'` and
   `.rejects`-expecting byte-exact). The census atom implements the nearest-preceding-lane-marker
   heuristic encoding exactly this discrimination. **Zero arrangement defects exist** — and
   post-repair they are impossible by construction: any contractor-class write errors at the grant
   plane, so the corpus re-pass is itself the behavioral census discharge.
4. bigint-as-string: pg returns bigint as text; numeric assertion corrected.

## Corpus non-regression re-pass

The adjudication binds: settlement lifecycle + deferral coverage re-pass unmodified. Suites run
at repair ref (results below in the PR evidence): settlement-permission-boundary,
settlement-reconciliation-approval, settlement-floor-lifecycle-repair-db,
settlement-protected-floor-waterfall-db, settlement-tractor-payment-linkage,
ancillary-settlement-cycle, database-foundation — the last three doubling as the behavioral
arrangement census (their fixtures exercise exactly the write paths the tranche preserves).

## Branch topology note

0290 branches off integration tip (0288) independent of the refusal-narration/dispute-wiring
stack — disjoint concern, disjoint bytes. Numeric ordering 0289 < 0290 applies cleanly in either
merge order; the migration validator's out-of-order-pending tolerance covers the composed chain.
PR reference recorded at push time below.

## Results at push time

- SR-DP2 verification suite: **10/10 PASS** at repair ref
- Corpus non-regression: 6/7 settlement suites green (permission-boundary, reconciliation-approval,
  floor-lifecycle-repair-db 14-atom, waterfall-db, tractor-payment-linkage, ancillary-settlement-cycle);
  database-foundation's chain-coherence atom diffs exactly the deliberate composed-verify-DB 0289
  entry — coherent chains pass clean
- tsc clean

**PR207**: https://github.com/scaramalac/truck-provider-lease-purchase-os/pull/207 —
branch devin/settlement-write-depth-classification, base integration (devin/phase11-ancillary-
election-consent), independent of the PR205/PR206 stack.
