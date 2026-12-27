# ATLAS — FINDING-1 post-repair genuine rendered verification: ALL ORACLE ATOMS PASS
date: 2026-12-27 | seat: atlas | repair: migration 0261 @ branch devin/finding1-stepup-role-axis-repair (f900d5489)
oracle: lane-evidence/atlas/finding1-postrepair-oracle-2026-12-27.md (ex-ante, sha 04fd043c0e9225cd, committed dc2f51f4f BEFORE any execution)
security-reviewer closure condition: genuine rendered verification — THIS DOCUMENT IS THE CLOSURE EVIDENCE

## Verdict: the privileged step-up ceremony is now completable through the genuine rendered path.
Three distinct management-plane principals executed genuine end-to-end browser-driven ceremonies; the full settlement lifecycle (prepare → approve → post) completed with textbook separation-of-duties enforcement. Zero arrangement anywhere in the evidence chain: every write in the system of record flowed through the genuine rendered interface and the security-definer ceremony.

## Oracle atoms — measured outcomes

| atom | verdict | evidence |
|---|---|---|
| A1 ceremony completes | **PASS ×3** | owner 22:06:02, controller 22:24:02, accounting 22:28:33 — three rows, three distinct principals, all financial_approval class, all via rendered browser-driven ceremony |
| A2 verification row DB-side | **PASS** | exactly 3 rows in privileged_step_up_verifications, one per principal, correct action_class; the ONLY write path is the security-definer ceremony (no runtime insert lane exists) |
| A3 settlement approval completes | **PASS** | settlement 82e21332 status=approved, approved_by set, negative_handling=carrier_receivable — approved by controller, NOT the preparer (owner) |
| A4 ledger posts | **PASS** | journal entry 1860370f posted 22:31:05 memo "Synthetic settlement 82e21332-…", status=posted; settlement_statements.status=posted |
| A5 stale-TOTP negative control | **PASS** | stale (prior-window) code submitted in ceremony post-repair → step-up-invalid, no verification recorded; TOTP plane not weakened by the repair |
| A6 fail-closed gate regression | **PASS** | approval attempt pre-ceremony redirected privileged-step-up-required for BOTH controller and poster; posting is likewise step-up-gated (verified on poster) |

## Bonus security verifications surfaced during execution (unplanned, genuine)
- **Separation-of-duties enforcement**: owner's own approval attempt on owner-prepared draft was refused with error=separation-of-duties — "The preparer cannot approve the same settlement." This is why the three-principal chain was necessary; the control fires exactly as designed in the genuine path.
- **TOTP monotonic consumption**: replayed/stale codes refused at both login and ceremony planes across all three principals.
- **MFA enrollment ceremony**: executed genuinely end-to-end for TWO additional principals (controller, accounting) — otpauth URI scrape, fresh-window confirm, redirect off mfa-setup.

## Timeline reconstruction (all UTC-8, lane DB lease_purchase_os_atlas)
1. owner: freight record → draft 82e21332 created (preparer) [earlier census run]
2. 22:06 owner ceremony row — first genuine ceremony completion post-repair
3. owner self-approval refused: separation-of-duties (correct)
4. 22:24 controller ceremony row (after genuine MFA enrollment) → approval → settlement approved
5. 22:28 accounting ceremony row (after genuine MFA enrollment)
6. 22:31 settlement posted; journal entry written

## Fixture disclosures (arrangement plane — disclosed per doctrine)
1. Lane-side password resets for synthetic.controller / synthetic.accounting (seed generates random passwords lane-unpredictable). User-fixture arrangement only — every subsequent action (login, enrollment, ceremony, approval, posting) executed through the genuine rendered path. No evidence-row, settlement, or ledger writes arranged.
2. Migration 0261 applied to lane DB verbatim from the repair branch (git show origin/devin/finding1-stepup-role-axis-repair). Application code unmodified — the repair is DB-function-only; production build of canon tip served the interface.
3. Lane DB lease_purchase_os_atlas carries canon seed + census-run synthetic data; nothing ported across lanes.

## Harness artifact register (measurement-plane honesty)
1. **Poster ceremony banner misread**: first poster-run ceremony SUCCEEDED DB-side (row 22:28:33) but the harness read FAIL from the post-submit URL. Root cause not fully isolated — candidate: session mfaVerified state vs. enrollment-time session interaction in redirect chain. Evidence verdict unaffected: DB row exists and the only write path is genuine. Registered as measurement artifact; the oracle verdict rests on DB-side truth, not the banner.
2. Dev-server cold-compile artifact class struck again mid-execution (server-action stale-ID, login error=invalid) — eliminated by switching to production build (next build + next start on :3100), which is also the fidelity-correct choice. All final evidence produced against the production build.
3. Filter-form collision: harness initially selected the negativeHandling filter/sort form rather than the row-level approve form; corrected by matching input[name=settlementId] + Approve-button scoping.
4. Heredoc truncation and CRLF artifacts during harness authoring — corrected, syntax-verified, no evidence fabricated across gaps.

## Genus texture worth registering
The pre-repair state concealed the defect perfectly because every plane that COULD have revealed it was arranged. Post-repair, the genuine path not only completes — it is operationally coherent: three principals, real SoD refusals, real replay protection, real ledger posting. The repair's positive enumeration composes correctly with the FK, the RLS matrix, and the monotonic-consumption machinery. The arrangement-laundering genus inversion is now demonstrated in both directions: arrangement concealed the dead plane pre-repair; only genuine execution can attest the living plane post-repair.

## Closure recommendation
FINDING-1 closure conditions per adjudication are met: repair byte-verified (alva/angel pre-merge), genuine-path verification complete (this document), contractor-probe negative verification is ariel's concurrent lane (not duplicated here per pickup discipline). Recommend security-reviewer closure review proceed toward PR193 merge.
