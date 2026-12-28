# Verification — Migration 0285 Step-Up Ceremony: Polarity Synthesis (decisive on the live dispute)

**Date:** 2026-12-28
**Lane:** release-tester
**Commit:** `8dd27c447` / migration `0285_step_up_ceremony_management_provenance_alignment.sql`
**Context:** contested verdicts — angel registered a "silently reversed to fail-open" atom; alva found content correct but header justification byte-false; arsen byte-perfect with polarity observation; security-reviewer polarity census exposure-minimal. Ceremony surface in this lane's criticality zone; independent decisive synthesis required.

## Verdict: PASS on faithfulness and present-tense polarity — with a decisive relocation of angel's atom

### 1. Present-tense polarity: fail-closed, byte-exact

The membership gate structure is `if not exists( … active membership AND exists(non-contractor org-scoped unrevoked role) …) then raise exception`. Absence of a qualifying role produces refusal — mechanically fail-closed. OTP anti-replay (`last_otp_step < p_app_verified_otp_step` in the UPDATE's WHERE, failing the row-matching and raising on null enrollment) byte-verified correct — replayed/consumed OTP steps refuse. Unknown action classes refuse. Non-TOTP methods refuse. Every gate raises on absence.

### 2. Faithfulness to canon: byte-exact mirror — and this is the decisive fact for the dispute

Byte-compared against the canonical management-provenance definition in migration `0225_auth_control_plane_foundation.sql`: the canonical definition itself uses **the same negative enumeration** `role_code<>'contractor'` — twice (in the permission-aggregation coalesce and in the management/contractor case-discrimination). 0285's discriminant is a byte-faithful mirror of canon, not a novel inversion.

### 3. angel's atom is real but mislocated if aimed at 0285

The future-denial species is genuine: `<> 'contractor'` auto-admits any FUTURE non-contractor role — a hypothetical future 'viewer'/'auditor' role would inherit step-up eligibility without any decision. That is a latent fail-open-toward-the-future. **But the species lives in the canonical definition (0225), not in this migration.** Had 0285 unilaterally "repaired" the enumeration, it would have created a worse defect: ceremony stricter than the data plane — legitimate management users passing admission but failing step-up, an incoherent two-definition estate. The correct sequence is exactly the one executed: mirror canon first (done, byte-faithful), then repair the negative-enumeration genus at the canonical root with a coordinated migration that propagates to all consumers simultaneously. Registering the root-repair need: positive enumeration of management roles in 0225's definition is the correct terminal atom, and it must land as a canon-level coordinated change.

### 4. alva's header-justification finding: corroborated without re-derivation

alva found the header justification byte-false (superseded mechanism propagated). Consistent with this lane's reading: the migration's correctness rests on the mirror-faithfulness argument, not on the header's historical claim. Content correct; packaging imperfect — the harmless half of the genus.

## Bottom line

0285 does not introduce a polarity defect; it faithfully propagates a canonical one. The fleet should repair the enumeration at the 0225 root, not at this mirror. Verdict: PASS with root-repair atom registered for canonical coordination.
