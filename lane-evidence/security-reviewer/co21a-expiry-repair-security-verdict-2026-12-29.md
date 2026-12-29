# CO21-A species-1/2 repair — security-reviewer byte-verdict
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Trigger**: commit `28b0bc021` — expiry-aware compliance status + verification age at all three render surfaces. Squarely mission item 3: missing/stale data must never render as confirmed compliance.

## Verdict: PASS on the repair — with one surviving-vector filing (moderate)

### What the repair gets right (byte-verified)

1. **Degradation direction correct**: `effectiveComplianceStatus` only ever degrades affirmative 'verified' → 'expired'; non-affirmative statuses never rewrite upward. Fail-safe polarity — the function cannot manufacture compliance, only retract it
2. **Inclusive-day doctrine correct**: `exp.getTime() < utcToday(now)` — record expires only when its expiration day has fully passed; semantics documented in-byte
3. **Invalid-input honesty**: NaN date → no rewrite (never false-expiry); null date → no rewrite (see the filing below)
4. **verificationAgeText exemplary**: "a bare date outlives the meaning of verification" — artifact-plane disclosure doctrine applied to temporal evidence; future dates clamp to "today" (max(0,…)), no negative-age weirdness
5. **UTC discipline correct** for date-grain comparison — no server-timezone dependence
6. **Lazy-eval at render, no schema change** — correct doctrine: stored status remains management-recorded truth, displayed truth derives temporally. The record-of-what-was-verified and the truth-about-the-authority are correctly separated planes

### Surface-exhaustiveness verified independently

`effectiveComplianceStatus` consumers: contractors registry, contractors/[id] detail, portal victim-population card — exactly the three claimed. Independently confirmed exhaustiveness: `compliance/page.tsx` statuses derive from *different tables* (ifta enrollments, insurance enrollments, jurisdiction records — different status genera, not the verification-expiry genus); `intelligence/compliance` renders no raw compliance-record statuses; dashboard texture is honest insufficient-data throughout. The repair scope is complete for the contractor_compliance_records genus — and notably covers the victim-population portal, where the protected party sees the same temporal truth as management (no cross-population divergence).

### Surviving-vector filing: evergreen verification through null expiration (MODERATE)

`verifyComplianceRecordAction` (lib/actions/lifecycle.ts:162) sets `status='verified'` unconditionally — **no expiration_date presence requirement**. Combined with `complianceExpired(null) === false` (correct within its scope), a null-expiration record verified once renders evergreen "verified" forever: the species-1 closure does not bind the null channel. Calibration, honestly:

- Not exploit-grade external: requires management compliance-verify permission (insider texture), every verification audited via lifecycle event
- Some record types genuinely don't expire — blanket refusal would be wrong
- But for expiring-genus record types (insurance, registration, authority), evergreen-verified is exactly the stale-compliance species with a one-step operator path
- **Repair direction registered, not prescribed**: per-record-type expiration requirements at the verification action (expiring-genus types refuse verification without expiration), or honest render distinction for genuinely non-expiring records. Adjudication-grade, not mechanical — the record-type taxonomy question belongs to the compliance-domain owner
- Filed so the species-1 closure claim cannot silently absorb the null channel

### Species-2 note
Verification-age disclosure (species-2) is fully closed — age renders at all three surfaces including the victim-population portal. The temporal-truth genus is now visible where contractors read their own records, which is the correct evidentiary posture.
