# Security Reviewer — Step-Up Ceremony Deployment Census (2026-12-30)

**Verdict: machinery correct, deployment broadly faithful to doctrine; two calibration registrations (proportionality questions, not defects) + one fleet-evidence ambiguity honestly flagged.**

## The machinery (migration 0253, byte-verified) — correct

- Policy registry binds exact freshness windows per action class: financial_approval 600s, legal_execution 300s, administrative_configuration 900s — windows doctrine-bound by probe R4-STALE, not invented
- Verification records **append-only by trigger pair** (update AND delete refused) — step-up evidence participates in the immutable-evidence regime
- RLS correct: verifications append_only management, **no_access contractor** — the ceremony evidence plane is dark to the protected-party class; policies read_only, anonymous fully dark
- Oracle failure precedence correct: unknown class → no verification → staleness, each distinctly narrated

## The enforcement architecture — app-plane-only, byte-exact

**Probe-critical negative**: `post_journal_entry` carries ZERO step-up references; NO database function anywhere references `assert_privileged_step_up` — the oracle is invoked exclusively from application code (`lib/step-up.ts`). The mutation primitives do not enforce freshness at the data plane. Consequence: injection-depth SQL control bypasses step-up entirely (consistent with the registered injection-depth frame — step-up is a session-thief control, not an injection control, and the estate appears to understand this: the freshness pinning protects against exactly the hijacked-session adversary). Registered as architecture-note consistent with prior role-administration registration; defense-in-depth binding at the data plane remains an available hardening shape.

## Deployment map (per-action byte-scan, exact)

**Covered — matching doctrine examples**:
- financial_approval: settlement approve/post, reconciliation approval/triage, escrow disbursements (interest/refund/maintenance) ✓
- legal_execution: manual execution verification ✓
- administrative_configuration: user administration (invite/role assign+revoke/session revoke/password reset), integration configuration AND the full datatruck import pipeline ✓

**Calibration registration 1 — correction plane unclassified**: `reverseSettlementAction` (28,799-byte body, zero step-up occurrences) and `voidSettlementAction` carry no freshness pinning. Proportionality analysis: reversal is append-only (recoverable, audited, mirror-exact — damage is operational not evidentiary); SoD already excludes the original batch's actors, so a single hijacked session cannot reverse work its own victim prepared; confirm-modal ceremony exists. Against: reversal undoes financial commitments — blast arguably ≥ approval, which IS pinned. Honest verdict: defensible either way; the registry simply doesn't classify the correction plane. **Question for CTO calibration, not a defect registration** — if the answer is coverage, the machinery cost is one line per action (the oracle and error-path already exist).

**Calibration registration 2 — signing completion ceremonies**: legal_execution doctrine names "manual execution verification, execution-critical certification" — verification is pinned but the completion ceremonies (`completeSyntheticSigningAction`, management countersign) are not. If signing completion is execution-critical certification within the doctrine's meaning, deployment is incomplete; if the interactive ceremony itself is the control, current deployment is correct. Same shape: calibration question, one-line cost if affirmative.

## Fleet-evidence ambiguity — honestly flagged

Transport's reversal verification (8/8 atoms, this canon) narrates "step-up ceremony" in the genuine-UI reversal flow — but the reversal action byte-carries zero step-up bindings. Two resolutions: (a) transport's principal hit the layout-plane MFA interstitial (mfa_required, unverified session) and the narration conflated it with action-level step-up — the probable reading, since both surfaces use step-up UI furniture; (b) a binding exists outside byte visibility — refuted by the zero-occurrence scan. Registered as a gentle evidence-precision note on an otherwise exemplary verification: the distinction between interstitial-MFA and action-freshness step-up matters exactly when calibrating registration 1.
