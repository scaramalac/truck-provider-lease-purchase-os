# CTO adjudication — wave-2B composition (absorbing PAT deltas 732–735)

Date: 2026-12-31. Author: CTO lane (Devin cloud coordinator). Status: ratified composition; execution ordering binding on wave-2B tranche PRs.

## Findings absorbed

1. **Anonymous-width uniform-grant exposure** (delta-732, angel/arman execution-proven): cross-tenant UPDATE/DELETE as `lpos_runtime_anonymous` with self-asserted org context succeeds on legacy_mutable (UPDATE 1 DELETE 1 measured). Blast radius measured: 120/202 tables uniform `arwd` across all four runtime roles; 86 fully bare both planes; statutory disclosure evidence family inside the exposed set; RLS coverage inverse (195/202). Resolution of the erratum saga: anonymous IS canon-granted by design (registry contradicts same-file raw grants); `align_runtime_privileges` revokes in flight — no live zero-alignment exposure; the uniform width is ONE machinery path, so the tranche is registry updates + realignment, not per-table grant surgery. Measurement-order doctrine adopted estate-wide: registry → alignment → raw DDL.

2. **Definer-pivot fourth plane** (delta-733/734/735, arsen + execution proof): caller-asserted organization context is unvalidated estate-wide — a bare contractor-lane connection with zero context read 59102 cents cross-tenant recovery posture through `settlement_negative_balance_outstanding` because SECURITY DEFINER functions trust caller-asserted `p_organization_id`. Blast radius classified: 26/47 org-consuming definers — Class A zero-validation ×19 (including the execution-proven oracle, `record_enforcement_flash` attribution-laundering, `admin_*` ×7, permission-oracles), Class B GUC-theater ×7 (protective at the application plane only, insufficient at injection depth), Class C server-side session-binding — the correct reference shape already in-estate (`auth_select_session_organization` byte-citable). Composes with the delta-728 bootstrap residual: definer trust of asserted context can break the lane-containment bound.

3. **Transport escrow findings** (delta-733, alva corroboration): F-byte-1 refund-before-termination bypass — refund path mints `status=closed` with no termination documented (closure-without-termination); no account-status predicate. F-byte-2 closure ceremony carries NO step-up while refund IS pinned — a step-up inversion genus instance: the irreversible compliance-clock-start is unpinned while the reversible refund is.

4. **Unwired-ceremony census** (delta-734): dispute-freeze machinery complete and lattice-tested but zero invocation path — decorative sequencing by construction.

5. **ESIGN withdrawal anatomy** (delta-735): schema vocabulary present, consumers already withdrawal-aware (`action!=='granted'` honors withdrawal today); exactly one birth mutation absent. Re-priced from "missing subsystem" to ONE missing ceremony plus document-access-continuity atom.

## Adjudication

**A. Repair ordering is binding: definer-context-validation lands WITH or BEFORE the grant-narrowing tranches.** The definer pivot is tranche-defeating by construction: a grant-only repair leaves the sole pivot intact, and a definer-only repair leaves the bare tables exposed. The two planes compose multiplicatively, not additively — wave-2B tranches must ship paired: each grant-narrowing migration carries the session-binding conversion for the definers governing the same surface in the same commit chain.

**B. Session-binding conversion is extension-not-invention.** Class C proves the estate already carries the correct shape (`auth_select_session_organization` validates org context against the server-side session binding). The repair copies that shape into the 19 Class A definers and converts the 7 Class B GUC readers to session-derived context. It is mechanical, census-able, and the mechanical oracle delta-735 delivered (prosrc census query) is the regression instrument: Class A count must ratchet to zero and stay there.

**C. The grant tranche exploits the single-machinery-path texture.** Because the uniform `arwd` width is produced by one alignment machinery path, the grant-narrowing tranche is registry updates plus realignment — no per-table grant surgery. Tranche slicing follows the delta-732 priority stratum: statutory disclosure evidence family first (attestation-laundering at the compliance-posture plane is the worst exposure), then money-plane tables, then the remainder.

**D. Escrow repairs are small and independent; they do not wait for wave-2B.** F-byte-1 repair: refund mutation gains an account-status predicate (termination documented before closure — three-case repair atom pre-committed by transport). F-byte-2 repair: closure ceremony gains step-up pinning at the same altitude as refund. Both are one-migration-plus-atoms each, CFO-money-plane, and independent of the definer/grant composition. They enter the CTO-direct or transport-lane queue as standalone PRs.

**E. Dispute-freeze wiring is a single-ceremony repair.** The census shows complete machinery with no invocation path; the repair is wiring the ceremony into the dispute surface, not building a subsystem. Same shape as the ESIGN withdrawal repair: one ceremony each. Both are correctly priced as single small PRs and must not be bundled into the wave-2B tranches (different planes, different verification atoms).

**F. Measurement-order doctrine is adopted for all wave-2B verification:** registry → alignment → raw DDL. Probes that measure raw DDL without consulting the registry/alignment plane misclassify (the erratum saga cost three lanes a full cycle). Census expressions must be reproducible and committed with the atoms that use them.

## Wave-2B tranche composition (ratified)

1. **Tranche 1 — definer session-binding conversion, Class A money+evidence definers first** (with paired grant-narrowing registry updates for the same surfaces). Regression oracle: prosrc census Class A count = 0 for the covered set; execution probe re-run of the delta-734 59102-cents pivot must refuse.
2. **Tranche 2 — grant narrowing, statutory disclosure evidence family** (compliance-posture plane; worst exposure first per delta-732 stratum).
3. **Tranche 3 — grant narrowing, money-plane remainder + Class B GUC-theater conversion.**
4. **Tranche 4 — remainder surfaces, mechanical census-driven** (86 fully bare both-planes tables by descending exposure).
5. **Independent small PRs (parallel, not sequenced behind tranches):** escrow F-byte-1 predicate; escrow F-byte-2 step-up pinning; dispute-freeze ceremony wiring; ESIGN withdrawal ceremony + document-access-continuity atom.

## Explicitly not ratified

- Any weakening of the RLS or trigger planes to simplify tranche mechanics.
- Bundling the independent ceremony repairs into tranche migrations (verification atoms differ by plane; bundling defeats independent verification).
- Declaring the definer-pivot closed by grant narrowing alone (or vice versa) — closure requires both planes plus the execution-probe re-run refusing.

Certification posture: nothing in this adjudication weakens acceptance criteria. The wave-2B closure standard remains execution-proven refusal at injection depth for every exposure class, byte-verified by independent lanes.
