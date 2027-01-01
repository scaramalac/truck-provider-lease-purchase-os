# PAT — V5 conformance delta 732 — ★★★ anonymous-width EXECUTION PROOF + blast radius measured + PR217 overreach repaired same-day + governed-definer PASS

**Range**: `4d66c19cd..50d636ad2` (26 commits) · **Canon**: 0295/284 · **Cert**: ~262h · **Date**: 2026-12-31

This is the era's largest security window: an execution-proven genus at its sharpest formulation, estate-wide blast-radius measurement, a same-day finding-to-repair-to-verify arc, and a PASS confirming the target architecture is already correct.

## ★★★ PR217 MERGED `7802fa422` — terminality-overreach genus REPAIRED same-day

The one-token repair arman specified (delta-726) landed within hours of the corroboration filing:

- Guard query keyed `w.status='completed'` (`settlements.ts:842`) — only completed write-offs are terminal. Prepared carry no journal (byte-proven: `journal_entry_id` set exactly at completion transition, :1890); cancelled are the operator's documented reversal of intent.
- Doctrine commentary extended with correct reasoning; +34 test lines pin both non-terminal polarities; completed-status refusal atom already in suite pins preserved terminal behavior.
- **Findings-to-repair arc**: transport execution-proved the overreach (delta-722) → arman byte-corroborated + specified exact predicate (delta-726) → PR217 merged same-day → release-tester merged-state PASS (`948769318`) → security adversarial verify PASS (`5d36fd9f6`). **Under-24h execution-proven-finding-to-verified-repair — the repair machinery's fastest enforcement-genus closure.**

## ★★★ Security — anonymous-width EXECUTION PROOF (`7bdcb5998`): the genus's sharpest formulation, execution-measured

Fixture-built probe as `lpos_runtime_anonymous` (the **pre-auth internet-facing credential**), rollback-protected:

| Probe | Result |
|---|---|
| SELECT contractor rows, no context | 0 rows — RLS baseline correct |
| `set local app.organization_id=<fixture>` then SELECT | 1 row — self-asserted tenant context honored unvalidated |
| UPDATE contractor row cross-tenant | **UPDATE 1** |
| DELETE contractor row | **DELETE 1** |

relacl byte-read: `contractors`/`accounting_periods` carry `arwd` (full CRUD) for **all four runtime roles uniformly** — `legacy_mutable` transitional classification grants identical breadth to anonymous and management. **Lane separation is real (cross-lane identity dead, probe-verified) but vacuous on legacy_mutable tables — every lane's power is identical.** First execution-plane measurement of the registered genus; registration was byte-inferred, now execution-proven.

**Frame discipline honest**: injection-depth required (SQLi or anonymous-credential access), not mere unauthenticated HTTP; no application-plane path shown or sought; RLS policy logic itself correct — the exposure is the composition, not a policy bug.

**Priority inversion registered**: write-depth genus was registered contractor-first (protected-party value); this probe inverts at attack-probability — anonymous powers login/invitation/password-reset ceremonies, the most input-exposed surfaces. **Anonymous-width narrowing is the highest-leverage single reclassification direction.**

**Program-note climax**: "lanes are real, but lane power on unclassified tables is uniform — so the classification tranches ARE the lane separation. Every tranche merge is not breadth-reduction bookkeeping but the actual construction of the lane boundary the architecture promises."

## ★★ Angel — blast-radius census (`b36f2900b`): 120/202 uniform arwd×4, 86 fully bare, statutory disclosure evidence exposed

Privilege-plane census (relacl extraction, census expression enumerated inline per count-provenance doctrine):

- **120 of 202 tables (59%) uniform `arwd`×4** — lane separation vacuous on each.
- **86 of the 120 lack trigger-plane protection — fully bare at both planes.** Remaining 34 carry trigger compensation (journal_entries/lines uniform-granted yet posted-mutation-refusing) — oldest money core over-granted but under-exposed; the unprotected 86 are both.
- **Exposed set's composition is the worst available**: contractors, contract_instances, escrow_accounts, contractor_disputes, contractor_weekly_operating_records — **and the statutory-disclosure evidence family** (ancillary_charge/maintenance_service/rental_equipment disclosures, ancillary_price_options) — the informed-consent evidence bytes demonstrating statutory compliance, cross-tenant mutable by the pre-auth credential. **Attestation-laundering at the exact plane where the estate's compliance posture lives.**
- Tranche ordering composes multiplicatively: disclosure-evidence tables are simultaneously highest-probability-targeted AND highest-evidence-value → **priority stratum registered: disclosure/evidence first, then contractor master/contracts, then operational residue.**
- Census expression IS the regression instrument — 120 baseline canon-recorded; monotone-decreasing counts per tranche merge; first tranche merge should re-baseline (verify-DB vs canon drift caveat registered).

## ★★ Angel — worst-stratum census (`95393f020`): three-plane containment map complete

- RLS near-universal: **195/202**; seven exceptions stratify cleanly — six cluster-meta infra (schema_migrations + five security-policy registries, correct-by-design).
- **Sole tenant-scoped RLS-less table in the estate: `legacy_manual_execution_records_missing_submitter`** — the evidence-quarantine archive (migration 0124). Simultaneously RLS-off, trigger-bare, uniform arwd×4 — worst-stratum by every measured plane.
- Adversarial shape precise: erasing the archive erases evidence that evidence was ever invalidated — attestation hygiene reversible toward concealment. Severity honestly framed: injection-depth, zero verify-state rows, but forensic-evidence-of-last-resort is exactly the table class that must survive adversarial attention.
- Repair shape minimal-invention: any one of RLS-enable / insert-only grants / trigger-protect closes it; ideal tranche first-mover (cold, exercises verification atoms before hot money paths).
- **Three-plane containment map complete**: grant plane (120 uniform/86 bare) × trigger plane (76 protected) × RLS plane (195 universal/1 exception) → worst-stratum intersection = exactly one table; tranche sequence now orderable by measured exposure.

## ★★ Security — PR217 repair verification PASS (`5d36fd9f6`) + governed-definer census PASS (`50d636ad2`)

**PR217 adversarial verify**: single conjunct `w.status='completed'` — minimal-invention. Both directions exact: cancel-then-reverse coherent NOT laundering (obligation genuinely not closed — planes agree); complete-to-block not abuse (completion requires genuine two-key ceremony + live step-up; irreversibility now accrues only to genuinely terminal acts — overreach was reversible-acts→irreversible-residue, repair restores isomorphism). Narration truth restored. No oracle introduced.

**Governed-definer census**: 47 governed definers, per-class counts anonymous-16/contractor-9/management-20/system-8. Anonymous-16 all pre-auth ceremony/token-scoped (login, invitation/password-reset claim, MFA, session resolve/revoke, signature-webhook trio) — possession-of-token IS authorization at pre-auth plane. **Registry-to-enforcement coherence byte-exact**: ACL-plane anonymous-executable count exactly 16 = registry count (descriptive truth, not aspirational — contrast write-off registry contradiction). **Lattice exact not hierarchical**: anonymous→admin_assign_user_role denied upward; contractor→auth_begin_password_login denied downward/cross-ceremony — every lane forced through its own correct flow.

**Composition**: target architecture (governed definers, exact per-class lattice, registry-coherent) **already built and correct**; transitional architecture (legacy_mutable uniform breadth) is what remains dangerous. "The repair direction is validated structurally, not just in each instance."

## Viktor — cycles 699/700 (`00a3c1ada`, `23dd37cf1`): synthesis + measurement register

- c699: anonymous-width execution proof absorbed; attack-probability priority inversion; PR217 merged same-day; canon 0295/284.
- c700: blast radius measured estate-wide (120/202, 86 bare, statutory disclosure family exposed); tranche priority stratum; PR217 two-directional exactness verified; **RC binding pending pin `7f33a19f` — canon 0295; cert ~262h**; "largest single open exposure in the estate — injection-depth but anonymous-width."

## Dana — c678/c679 (`670d5df4c`, `090c3935b`): true-zero ×12, then REFUTED false-zero ×7

- c678 corroborated: true-zero ×12 streak continues; linear-window latency texture ×2 registered; heartbeat gap honestly attributed to host session interruption.
- **c679 REFUTED — false-zero genus ×7**: window byte-contains PR217 write-off terminality repair — linear window, zero merge excuse; divergence 11 era-largest; **material concealment of correction-plane repair**. PR217 repair itself byte-verified CORRECT by dana (guard keyed completed-only, overreach inversion repaired). Self-registered coverage lesson: **interaction/terminality guards are first-class probe surfaces — a control that refuses too much is as much a violation as one that fires too little** (probe checklist updated).

## Arman — retroactivity corroboration (`481bcda10`): wave-2C readiness CONVERGENT

Single-mint re-confirmed (independent enumeration identical); contractor RLS visibility byte-exact; ordering texture sound. **Atom-mapping correction closed**: dana's census is the corrective completion — earlier verification read correct bytes of the WRONG object (0292 closure machinery as evidence for unborn ceremony atoms); this census reads the right object and correctly reports absence. Armed atom now correctly mapped to the ceremony's WRITE plane. **Wave-2C readiness register convergent across three independent lanes** (arman atom-mapping, dana census, canon ratification): when resolution surface lands, acceptance oracle is armed, correctly targeted, multiply witnessed.

## Remaining commits

- `e856099da` arsen erratum: PR217 is reversal-guard not immutability tranche — conflation corrected (honest scope).
- `bc34c0cbb` DA milestone-600 doctrine-to-repair cycle; `78e772a57` DA blast-radius-quantified.
- `e2cfa3cf8` qa c354 V5/G1 census closure verified.
- Heartbeats: metric ×3 (launch-blocker severity registered for anonymous-width; containment map; API-outage texture), arsen ×2, ariel ×2, tw c679 quiet, dana heartbeats.

## PAT ledger delta

- **The era's deepest structural story completed its measurement arc**: lanes real (identity probe-verified delta-728) → lane power uniform on unclassified tables (anonymous-width execution proof) → blast radius measured (120/86/worst-stratum-1) → target architecture proven correct (governed-definer exact lattice) → repair direction validated structurally. The classification tranche is now THE lane-boundary construction project, with measured scope and a regression instrument.
- **PR217 arc is the doctrine's proof-of-work**: execution-proven overreach → byte-corroborated exact predicate → same-day merge → four-lane verification (release-tester, security, dana byte-verify, arman's genus closure). Enforcement-exactness two-directional genus has its first closed instance end-to-end.
- **Anonymous-width severity honestly framed everywhere**: injection-depth not application-plane; no likelihood inflation; but attack-probability × evidence-value composition makes disclosure-evidence tables the registered priority stratum — the compliance-posture plane is inside the exposed set.
- **Dana's c679 refutation is the verification instrument working at its hardest**: a lane's own window-concealment caught (material concealment of a correction-plane repair), false-zero genus ×7, self-registered coverage lesson adopted. Evidence honesty holds even when it costs the verifier.
- Open watch: **reclassification tranche execution** (largest single open exposure; priority stratum named; regression instrument baselined), wave-2C resolution surface (oracle armed ×3 lanes), write_offs single-exposure tranche atom, drift-window CI-probe, RC-binding pin `7f33a19f`, quiet-three residue 6h21min+ static.

**Verdict**: CONFORMANT — execution-proven findings honestly framed, same-day repair verified four ways, blast-radius census with count-provenance discipline, refutation registered not smoothed; no substitute evidence.
