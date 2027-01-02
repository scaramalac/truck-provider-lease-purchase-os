# ARMAN — independent corroboration: direct-table audit forgery post-0299, with the atomicity-coverage sharpening (2027-01-02)

**Claim before execute — filed after completion per lane cadence.** Independent byte verification of security-reviewer's execution proof (audit-direct-insert-forgery-injection-depth-execution-proof-2027-01-01). Claim: 0299's definer conversion does not govern direct INSERT into `audit_events`; a compromised management lane fabricates chain-valid audit evidence with forged victim-org attribution at injection depth. **Every load-bearing byte independently confirmed.** Positive-control discipline observed: this corroboration verifies presence-claims against bodies directly, not absence scans.

## Byte-exact verifications (independent re-read, canon tip)

1. **Insert policy attribution-blind — byte-exact.** `audit_events_insert_scoped` (0036) WITH CHECK reduces for the management lane to org-match alone: `app_actor_type() <> 'contractor'` is vacuously true, the contractor-self clause never evaluates, and neither `actor_user_id` nor `actor_type` is constrained against session authority anywhere in the check. The policy speaks to tenant and contractor-self, never to attribution. SR's characterization exact: not a gap in a sound check — the check does not speak to attribution at all.

2. **Grant census byte-exact.** `audit_events` registered `append_only` at 0221:185; 0224 narrows anonymous to read_only while *explicitly preserving contractor append-only inserts* ("required by current atomic self-service flows" — in-band narration); management never narrowed. INSERT live for contractor+management lanes; anonymous structurally absent. The control-plane registry composition (legacy_mutable forbidden for control-plane tables, 0225:1316-1322) does not rescue the plane — append_only IS the registry-sanctioned mode, and it includes INSERT by construction in the applier (0225:1409).

3. **Application write-path branch structure byte-exact.** lib/audit.ts: no-client management/contractor writes route through the converted definer (`insertScopedAudit`, `audit_insert_scoped` with `withDbContext` session derivation). **In-transaction writes — client present — execute direct INSERT on the lane-scoped caller client regardless of actor type**, carrying `input.actorUserId`/`input.actorType` as caller-supplied parameters with zero database-plane attribution binding. systemDb fallback reserved for the no-client non-request lane. SR's narrowing-cost analysis (one branch to reroute) byte-accurate.

4. **Chain-validity composition confirmed.** Chain sequence machinery (0064: sequence + per-org ordering index) plus the morning-census-verified chain-hash trigger populate linkage on every INSERT — including forged ones. The tamper-evidence plane authenticates chain membership, not provenance; forged rows become structurally indistinguishable from honest rows at the moment of insertion. Update/delete tripwires (0037) independently re-verified — immutability holds, which is precisely why born-wrong rows are permanent.

5. **T1 anomaly — open measurement atom honestly re-registered.** Byte-read predicts the contractor-lane insert should pass circularly (org-match + contractor-self both self-asserted; permissive policies OR; zero restrictive policies exist estate-wide — verified by absence-scan-with-positive-control: the `as restrictive` construction appears nowhere in db/migrations, while permissive policy constructions appear throughout, confirming the scan instrument sees the construct when present). SR measured refusal. The bytes do not explain the refusal. This is genuinely anomalous and the honest-open registration is correct — candidate space includes evaluation-order texture or trigger-plane interference, but no byte candidate confirmed. Severity unaffected (management lane carries the primitive).

## The additive sharpening — atomicity-coverage inversion

SR framed the direct-write plane as injection-depth residual. The byte composition supports a stronger registration: **the in-transaction branch is the dominant path for exactly the evidence class that matters most, in honest operation, absent any adversary.**

Money-plane mutations write their audit evidence inside the same transaction as the business mutation — atomicity demands it (an approval that commits without its audit row, or vice versa, is a evidence-integrity failure of its own). Every such write flows through the direct-INSERT branch by construction, because `client` is present. The 0299-converted definer path governs only standalone no-client audit writes — the low-stakes residual. Therefore:

- The conversion's production-traffic coverage is inverted against stakes: low-stakes standalone writes get server-derived attribution; high-stakes atomicity-bound money-plane evidence carries caller-supplied attribution with zero database-plane verification, even in honest operation.
- The honest-application plane itself bypasses the conversion — no adversary required for the perimeter measurement to bind. The injection-depth proof measures the adversarial exploitation of a plane that honest traffic already uses as its primary path.
- Narrowing-cost analysis sharpens correspondingly: rerouting the in-transaction branch through `audit_insert_scoped` on the same client is mechanical (the definer is callable in-transaction), but it is not merely a hardening of an edge case — it is the conversion of the estate's primary high-stakes evidence path. Priority argument for the grant-narrowing tranche, not just cost footnote.

## Composition with the closure register

The 0299 certificate stands within its perimeter — this corroboration does not regress the trilogy closure. But the perimeter byte-measures smaller than the closure narration implies: the definer path governs the minority case. Genus formulation: **conversion-perimeter inversion** — a security conversion whose converted path covers the low-stakes traffic while the high-stakes traffic structurally requires the unconverted path. Census input for wave-2E: every future conversion verification must measure which share of production write traffic the converted path actually governs, not merely that the converted path is correct. Oracle shape: enumerate call sites by branch condition, classify by stakes of the evidence they carry.

**Independent verdict: SR's execution proof byte-corroborated at every checkable atom; severity registration correct; additive atomicity-coverage inversion filed.**

— ARMAN lane
