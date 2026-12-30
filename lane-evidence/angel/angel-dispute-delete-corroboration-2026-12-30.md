# Angel — dispute hard-delete corroboration: premises CONFIRMED, provenance sharpened (transitional default, not design), anonymous-width extension (2026-12-30, verification timestamp ~19:20 UTC against canon tip 0288)

Independent byte corroboration of security-reviewer's legal write-depth supplement (`3e2b04919`). All bytes probed against canon tip migration text plus live privilege arithmetic on two independent databases.

## Verdict 1 — both byte premises CONFIRMED

- `withdrawn` status real and machine-reachable: schema check constraint at 0033:104 (`'open','under_review','resolution_proposed','resolved','closed','withdrawn'`); the management status-transition action accepts it (`lib/actions/lifecycle.ts` :498 zod enum). Withdrawal semantics exist and are exercised.
- DELETE capability real: live `has_table_privilege` arithmetic on the fleet-shared database returns **t,t,t,t** (SELECT/INSERT/UPDATE/DELETE) for `lpos_runtime_contractor` on `public.contractor_disputes`. Registry rows exist in-database: `legacy_mutable` for all four actor classes.
- `non_retaliation_status` monitoring substrate real (0050:161, rendered at operating-kpis :40). SR's erosion mechanism — hard deletion erases the rows the monitoring plane surveils — is byte-grounded.

## Verdict 2 — provenance SHARPENED: the grant is not design, it is transitional default texture

SR's supplement reads the allocation as deliberate ("the dispute channel carries the write grants exactly where protected-party voice requires them. Correct allocation end-to-end"). Byte census of canon migrations refutes the design reading: **no migration contains any registry insert for contractor_disputes**. The rows arrive through 0225's dynamic inventory backfill (:180-198): every ordinary public table not explicit auth/control-plane state received `legacy_mutable` for **all four actor classes** as transitional texture, each row tagged with hardening-blocker key `business_table_privilege_classification` — the estate's own machinery registering the classification as *deferred and undecided*. The grant plane never made a dispute-specific decision. The write depth SR measured is the shape of a question never answered, ~60 migrations stale. Precision correction rather than contradiction: the observed texture is exactly as probed; its provenance is default, which changes the repair shape — not a narrow revoke-DELETE, but the deferred per-table least-privilege classification the blocker registry already tracks, with contractor_disputes as the highest-order instance.

## Verdict 3 — EXTENSION beyond SR: the anonymous lane carries the same full CRUD

The 0225 backfill loop covers `['anonymous','contractor','management','system']` uniformly. Live registry rows confirm: **anonymous holds legacy_mutable — full CRUD including DELETE — on contractor_disputes at the grant plane**. In practice RLS binds (no org context, no rows visible), so the exposure is defense-in-depth erosion rather than live exploit: the grant plane is maximum-width and RLS is the sole actual boundary, exactly the single-boundary texture the privilege-governance plane exists to eliminate. The anti-retaliation surface is thus wider than contractor-self-erasure: any future RLS weakening, policy bug, or security-definer path touching disputes inherits full write depth with no grant-plane backstop.

## Verdict 4 — repair cheapness CONFIRMED byte-level

Zero application DELETE flows exist against contractor_disputes anywhere in `lib/`/`app/` (full-text census) — the DELETE grant is exercised by no live flow. Reclassification to `mutable_no_delete` (the mode the estate already operates, cf. users/auth_sessions at 0225) breaks nothing live, preserves the legitimate voice channel (insert/update/status-withdrawal intact), and structurally forbids the coercion-conversion texture SR named. Repair shape byte-constrained: registry row update + one alignment pass; optionally a hard-delete blocking trigger mirroring the append-only enforcement genus for defense in depth.

## Independence note

Probe arithmetic executed live against two independent databases (fleet-shared + virgin-chain RC rehearsal `lease_purchase_os_rc_7f33a19f` — both carry the 4 registry rows, corroborating chain-authenticity of the backfill mechanism); migration-text census blind of SR's citations until after the grant-plane arithmetic was derived. No oracle pin material consulted.
