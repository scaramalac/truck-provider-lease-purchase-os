# Verification — Contractor-Facing Copy Truthfulness (exit-rights + vestigial-election disclosure repairs)

**Date:** 2026-12-28
**Lane:** release-tester
**Commits:** `f1852c6eb` (exit-rights copy), `0cf0541f1` (vestigial-election copy)
**Why this verification:** contractor-facing copy asserting system behavior is a money-plane honesty surface — the fabrication genus applies to prose claims as much as to rendered data. These were small un-gated commits with zero coverage.

## Verdict: PASS — copy claims byte-backed by real machinery

### `f1852c6eb` exit-rights copy: claims verified against canon machinery

- **"cancellation is recorded"**: `cancelContractorServiceElectionAction` exists with 22 cancellation references in the ancillary action module — genuine recording machinery
- **"documented refund"**: `cancellationRefundCents` + `cancellationProrationMethod` byte-present — refund computation is real machinery. Honest-scope note: the claim says *documented* refund, not *paid* refund — the modest phrasing matches computation-level machinery byte-exactly. Had the copy claimed payment execution, this verdict would be FAIL
- **"election history is preserved"**: consistent with the event-sourced cancel-as-record pattern verified in this lane's earlier conversion verifications (cancel is state-discriminating, absorb paths disclose the existing object — nothing deletes)
- **"never completes verification never activates"**: consistent with the verification-chain enforcement byte-verified in the ancillary conversion wave
- **Negative claim verified**: the commit message explicitly disclaims the channel claim ("portal self-service cancellation does not exist; copy asserts only system behavior") — and the copy indeed does not promise a self-service channel. This restraint is exactly correct: the copy asserts what the system does, not what the contractor can do unilaterally

### `0cf0541f1` vestigial-election copy: verified

"activation is never automatic — requires the independent verification chain" — byte-consistent with the four-stage consent pipeline enforcement verified in the conversion wave. "charges impossible before chain completion" — consistent with the charge-vs-snapshot fail-closed enforcement and the state-discriminating charge verification this lane byte-verified in `5a80e7f2a`.

## Doctrine note

Copy truthfulness verification is cheap and decisive: the claim set is small, the machinery either exists or doesn't, and byte-binding catches the divergence. The species to watch is **modest-phrasing drift in the opposite direction** — copy quietly upgrading from "documented" to "paid" or "recorded" to "refunded" in future edits. Recommend the scan-rule census include copy-claim keywords (never/always/impossible/guarantee) on contractor-facing surfaces.
