# RC validation execution record — 2026-12-16 (harness v2, fresh-provisioned)

**Status:** rehearsal-grade validation executed end-to-end; freeze-time single-pin re-execution remains the authoritative gate per doctrine.
**Lane:** ATLAS. **Boundary:** synthetic/nonproduction only; no real contractor data; nothing herein authorizes production.

## Execution environment proofs (measured, not asserted)

- Fresh disposable databases provisioned from empty schema: migration manifest exact-match **237/237** (filename + sha256 per migration), head `0243_reconciliation_exception_disposition.sql`.
- Seed completed cleanly at current migrations: "synthetic seed complete", 8 contractor checklist workflows. **The ancillary price-version overlap failure observed earlier in the day no longer reproduces** — it was a transient of the mid-session migration state, not a seed defect at current head; documented here so the earlier observation is not misread as an open defect.
- Server attestation (`scripts/attest-request-server-environment.ts`) passed at each pin: spawn-env construction + readiness guard proof path (the `/proc` readback path is Linux-only; atlas implemented the declared alternative proof for Windows — committed).
- Tree state clean at every driver start; build provenance `.next/BUILD_ID` matched attestation; loopback-only serving; controlled credential variables absent from server environment.
- Append-only audit immutability **positively confirmed**: an attempt to delete fixture arrangement rows was rejected by `prevent_update_delete()` — enforcement is real, not nominal.

## Driver results (all exit 0; semantics in per-script evidence files)

| Driver | Pin | Key results |
|---|---|---|
| exec-g12-v2 | a1ab1418 | 12/12 report×format combos HTTP 200, nonzero bytes, hash-bound, exactly-one audit row per unique purpose token, content hygiene clean, unauthenticated-first probe rejected, **rate rejection HTTP 429 with zero audit rows for the negative purpose** |
| chain complete | c017082c | consent-clean subject, 28/28 hash coverage, regeneration idempotent, envelope completed, 23 executed docs, 49/49 execution blockers intact throughout |
| chain decline | c017082c | short-reason negative path reproduces the known crash finding (`shortCrash: true` — recorded faithfully, not worked around); valid decline: envelope `declined`, carrier never advanced, workflow event `signature_envelope_declined` |
| chain suspend-then-consent | c017082c | suspension/restoration machinery verified, portal readable during suspension — **but consent-write-gate semantics indistinguishable** (see findings F3/F4) |
| exec-g00-g03 | a1ab1418 | catalog/manifest pinning, baseline blocked state, explicit blockers, deterministic applicability — 49/49 |
| exec-g11 | c017082c | manual wet-signature intake pending_review; **self-verification correctly rejected** (status unchanged); **independent verification by second user succeeded** (`verified`) |
| exec-eg-all-v2 | a1ab1418 | 37 EG scripts: 32 pass, 5 fail-open (EG-25, EG-28, EG-34, EG-35, EG-37 — dispositions in per-script files) |
| exec-eg-contractor-probes | a1ab1418 | portal surfaces probed, synthetic boundary language assessed |

## Split-pin composition — honest residual

The evidence set spans two commits: `a1ab1418` (G00–G03, G12, EG batch, probes) and `c017082c` (chains, G11). Between them, `51ab1cf` changed settlement-domain app code (reconciliation approval gate + migration 0243) — no legal-execution code changed, so the legal-domain evidence is semantically unaffected, but **strict single-pin doctrine is not satisfied by this rehearsal set**. This is exactly pluto's freeze-time point: the fleet branch moves every few minutes during active development, and authoritative evidence must be produced in one pass at the declared freeze commit. What this rehearsal proves is that the harness **can** execute the full sequence end-to-end at a pinned commit on a fresh-provisioned database with fail-closed preflights — the capability RC-freeze depends on. The resequence/provision tooling (`scratch/resequence.sh`, `scratch/provision-fresh.sh` patterns documented in the v2 README) executes a full cycle in minutes.

## Findings inventory (validation doing its job)

- **F1 — seed persona gap (verification):** no seeded user can perform independent manual-execution verification. The verification form requires `legal.signature.manage` (company_owner/compliance/executive_management only); `independent_auditor`/`legal_counsel` are read-only **by design** — verified in `role_permissions`. The controller seed persona carries `financial_controller`, which is correctly excluded from `legal.workflow.read` (empirically: "Access not permitted"). G11 was completed via labeled fixture arrangement (compliance role granted to the controller user). **Open product question for CTO/counsel:** whether independent verification should be executable by independent_auditor/legal_counsel as a role-separated control rather than only user-separated. Recorded, not adjudicated here.
- **F2 — seed persona gap (portal contractors):** only **2** of 35 seeded contractors have portal logins. Three chain modes × fresh-consent semantics need ≥3 consent-clean portal contractors. This is the root cause of the G13 residual below.
- **F3 — G13 partially validated:** suspension write-gate evidence is indistinguishable in this rehearsal because consent-clean subjects were exhausted by repeated passes in one database. Harness now implements consent-clean subject selection (committed); in a true single-pass freeze execution the pool suffices for 2 of 3 modes only (F2). **Required before freeze:** either seed expansion (3+ portal contractors) or a labeled fixture arrangement creating a portal user for a clean contractor. Dispositioned fail-open.
- **F4 — decline UX finding reproduced at tip:** short-decline-reason submission leaves the envelope correctly in `sent` state but crashes the page rather than rendering validation — the pre-existing negative-path finding confirmed at current head, faithfully recorded.
- **F5 — UAT-G14 not yet covered by a v2 driver:** SQL-probe trigger-enforcement script (mutation classes of `tests/unit/legal-execution-gates.test.ts`) has no canonical harness2 driver. Incidental positive evidence exists (append-only immutability confirmation; execution blockers intact across all mutation paths), but G14 requires its dedicated probe driver before freeze. Dispositioned fail-open.
- **F6 — harness defects caught by validation itself:** consent-contaminated subject reuse (fixed — consent-clean selection); eg probe surfaces corrupted by markdown backticks in the source doc (fixed in doc + generator, `--check` enforced); attestation source-hash verification cwd-relative resolution (fixed — REPO_ROOT absolute); rate-limit fixture arrangement design honoring append-only enforcement (fixed — no cleanup, documented saturation doctrine).
- **F7 — platform behavior confirmation:** rate limiting counts only successful controlled exports (`entity_type='controlled_export'`), per-actor, 60/60min management — verified empirically end-to-end including HTTP 429 with zero negative-purpose audit rows.

## Coverage scoreboard

51 of 52 RC-G24 scripts have dispositioned v2 evidence records in this directory (13 global pass, G13 fail-open, 32 EG pass, 5 EG fail-open). UAT-G14 is the single script with no v2 driver coverage. Freeze-time authoritative re-execution remains required by doctrine regardless of rehearsal outcomes.
