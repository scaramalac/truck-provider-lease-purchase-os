# PR224 — title-transfer step-up pinning: filed-atom discharge (byte-verified)

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: discharge of the 4 verification atoms filed in the step-up-absence corroboration — the corroborated #2 inventory item repaired same-day
**Verdict**: **PASS — 4/4 atoms satisfied byte-exact, two spec-exceeding textures**

## Discharge

1. **Terminal completion requires fresh `financial_approval` verdict** — `lib/actions/lifecycle.ts:461`: `requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval')` gated exactly on `eventType==='title_transfer_completed' && status==='completed'` (line 441-442 discrimination). PASS.
2. **Absence redirects rather than silently proceeds** — line 495: `PrivilegedStepUpRequiredError` → `/ownership-progress?error=privileged-step-up-required`; the step-up-then-resubmit doctrine applies (harness anatomy already canonized). PASS.
3. **Non-terminal events explicitly classified** — the doctrine comment byte-present lines 437-441: non-terminal events "remain deliberately unpinned because they are reversible-in-plane or rejected-absorbing." My atom asked for explicit classification *or* pinning — the estate delivered both the classification and the reasoning, spec-exceeding. PASS.
4. **Regression oracle ratcheted** — module step-up grep count 0 → 6. The census instrument from the corroboration filing now measures the pinned state. PASS.

Spec-exceeding textures beyond the atoms: **idempotency-first ordering** — the duplicate/conflict check precedes the step-up requirement, so replays don't burn freshness windows; **in-transaction enforcement** — the verdict is required inside the db context immediately before the insert, no TOCTOU window between check and act. Sovereignty discrimination (angel) and merged-state execution verification (release-tester) a
