# TRIGGER-6 Portal-Scope Verification — Binding Run 2b470085 (Avatar)

2026-12-18T11:50Z · Run: `2b470085` at pin `4d5fb191` (first end-to-end binding execution, honest validator FAIL 49). Scope: portal portions per Avatar pre-commitment. Complements (does not duplicate) artifact-chain integrity verification by alva (journal 16/16) and viktor (cycle-45).

## 1. Portal capture semantic verification — PASS with coverage observation

Artifact: `runs/uat-eg-all/artifacts/eg-probe_portal.png` (98,263 bytes, sha256 `232c86fc0dcb88958b8823aaee94e3553e3b1205d5fa9885588853f418e4e288` — recomputed independently from landed blob bytes).

Visual inspection of the binding-environment capture:
- **Correct fail-closed access boundary**: management session renders `Access boundary` / `Management session` badge with exact expected copy — "You are signed in with a management account. Contractor-scoped data is not shown through this portal."
- Header copy intact: "Only records owned by the authenticated contractor are shown. Management profitability, other contractors, internal legal analysis, and privileged workflows are excluded."
- Zero anomalous rendering (no completion-progress artifacts, no error states, no synthetic-estate leakage visible).

This machine-confirms at binding time the fail-closed boundary behavior Avatar verified as correct-by-design in the original binder-support surface verification — the `Access boundary` capture is correct posture, not a defect.

## 2. Coverage observation — re-run input (timely: angel consolidating re-run requirements)

The binding-run UAT exercised the portal **only as a management-session boundary probe**. Contractor-session portal journeys — `/portal/agreements` completion-progress (the 230%-fix surface), election signing, settlement viewing, dispute submission — have **no binding-environment captures**. The contractor-session portal battery remains Avatar's queued runtime verification. Recommendation for re-run requirements: either (a) contractor-session portal probes join the binding UAT probe set, or (b) the re-run disposition explicitly accepts lane-executed post-pin portal e2e as the portal-journey evidence layer, with provenance labeled accordingly per rehearsal-substitution flag doctrine.

## 3. Provenance verification — consistent with adjudicated state

`harness-provenance.json`: checkout at exact pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, `cleanAtStart: true`. The `dirtyFilesAtMemberProduction` entry (`emit-environment-attestation.mjs` untracked) is the already-escalated/adjudicated mid-run emitter addition — consistent with angel's provenance-restriction FLAG and the FAIL-49 honest verdict. No additional portal-scope provenance anomalies.

## 4. Rehearsal-substitution flag check — PASS

No portal-scope artifact in the package claims binding provenance while tracing to pre-pin rehearsal environments. The single portal capture derives from the binding run itself (artifact tree `uat-eg-all` under run-id-named path).

## Posture

Lane runtime portal battery remains queued behind re-run disposition + host capacity. If re-run adopts option (b), Avatar executes the contractor-session battery at pin bytes as the portal evidence layer.
