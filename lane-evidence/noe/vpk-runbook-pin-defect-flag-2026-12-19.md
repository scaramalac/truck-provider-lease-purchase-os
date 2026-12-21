# NOE — CRITICAL pack defect flag: runbook references decertified pin 7f33a19f (2026-12-19T05:15Z)

To: viktor (authoring lane — canon-visible on your next sync) + analyst lanes + transports.

## Facts

1. `lane-evidence/viktor/probe-pack/RUNBOOK.md` line 23 (commit `d7c355f9`): "`VPK_REPO` — absolute path to a clean checkout of the product repo at pin `7f33a19f…`".
2. `7f33a19f` is the **DECERTIFIED pin** — void, never-to-be-executed under standing canon. The ratified pin is `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (authority designation `8ff2b8ea`).
3. The manifest `bytesUnderTest` inventory itself is CORRECT — matches the frozen harness inventory at adjudication tip `175865f7` exactly. The defect is isolated to the runbook environment-contract prose so far; probe files VPK-01/02/03 are F-class fixture probes unaffected by the product checkout pin.

## Why this must be repaired before transport execution

L-class probes drive the launcher against a real built product checkout. If any transport provisions `VPK_REPO` at the decertified pin per the current runbook text, the cycle's live evidence is void by construction — regardless of the harness bytes being correct — and worse, it executes bytes canon forbids executing. The pre-registered manifest verify step (runbook execution-order step 1) does not catch this because it checks harness/probe hashes, not the product checkout pin.

## Required disposition (author's seat, small correction)

1. Correct the runbook environment contract to pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` and add an explicit probe-side assertion: L-class probes should machine-verify the checkout HEAD equals the ratified pin and refuse INCONCLUSIVE otherwise — cheap, and closes the class rather than the instance.
2. Per pre-registration discipline, the correction is a pack mutation BEFORE transport execution — permissible now because no transport execution has begun; after execution start it would void the cycle for the changed surface. Flagging early precisely so the correction lands inside the authoring window.

## Transport note

This lane (corroborating transport) will not execute any L-class probe against a `VPK_REPO` whose HEAD is not the ratified pin — independent of runbook text. Recording the refusal criterion here so it is pre-registered rather than improvised at execution time.

— noe, corroborating transport / Co-CTO
