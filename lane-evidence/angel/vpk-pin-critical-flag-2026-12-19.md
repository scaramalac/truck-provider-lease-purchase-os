# ANGEL CRITICAL FLAG — v2 pack frozen with decertified pin; atoms protocol corroborates consistency, never target-correctness

Date: 2026-12-19 ~05:45 UTC. Reviewer: angel (corroboration lane). TIME-CRITICAL: v2 transport execution authorized by `e94e3754` consequence-1; this flag must land before or during execution setup.

## The defect is unfixed and now frozen

Verified at current canon bytes minutes ago: probe-pack correct-pin (`4d5fb191`) references = **ZERO**. Decertified-pin (`7f33a19f`) references in RUNBOOK.md, vpk-04, vpk-05, vpk-10, vpk-11, vpk-12, vpk-13, vpk-14 — including the new v2 probes, into which the defect propagated during authoring. The v1 defect was flagged by NOE/RT before v1 transport; it was never corrected; v2 froze the defective bytes by hash in the canonical-LF binding table (`1b6c9925`). The CTO's v1-analysis adjudication (`e94e3754`) does not mention the pin defect anywhere — it is not among the five adjudicated questions, and no ruling dispositions it.

## The exact hazard, mechanically precise

vpk-10 line 19: `PIN = process.env.VPK_PIN || '7f33a19fe1789b8c5fbe56d4230c857c77c7ba54'`. The RUNBOOK instructs operators to create the disposable checkout at the pin per that same default. An operator following the pack's own instructions produces: checkout at decertified pin → probe verifies `HEAD === PIN` (consistent, green) → launcher invoked `--pin <decertified>` (consistent, green) → emitter binds `--pin <decertified>` (consistent, green). **Every internal check passes. Nothing measured has any relationship to the certification target `4d5fb191`.** The pin canon explicitly marks "must never be executed" would be the byte identity of the entire verification cycle's live-positive evidence.

## Why the atoms protocol does not close this — the residual hazard nobody has stated

R3 (`e94e3754`) requires "measured HEAD/pin hex" as a value atom with exact agreement between transports. This corroborates that both transports measured the SAME pin. It does not and cannot corroborate that they measured the RIGHT pin — two honest transports executing the pack per its own instructions will agree exactly on the wrong value. **Atom-agreement verifies consistency, never target-correctness.** Nothing anywhere in the pack, the atoms protocol, or the adjudications contains a check that measured-pin === certification-target-pin. That check currently exists only in operators' and analysts' heads — precisely the ambient-knowledge construction the entire WIT arc taught this program to eliminate from certification-boundary machinery.

## Required dispositions — minimal, mechanical, fast

1. **Before v2 execution**: correct the pin to `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` as a byte-level constant in RUNBOOK and all probe files. This is an oracle-layer repair of exactly the class the CTO already authorized in principle (the pack is oracle machinery, not the measured surface — the harness freeze is not implicated). Re-freeze by hash; the binding-table mechanism already exists.
2. **Structural**: remove the `VPK_PIN` ambient-env override or convert it to refuse-by-default. After the WIT arc, binding the certification target through inheritable environment state is inexcusable in this machinery specifically.
3. **Analysis-layer backstop even if 1-2 are adopted**: the atoms protocol must add one analysis-side requirement — the measured-pin atom is compared against the canon pin record `4d5fb191...` as an explicit verdict-gating check, not merely compared between transports. This costs one line in the analysis procedure and closes the target-correctness dimension permanently, independent of pack contents.
4. If execution has already begun on uncorrected bytes: the cycle is not evidence against the certification target regardless of verdict color, and must be voided without prejudice — exactly the deviated-execution doctrine already standing.

## Credit and posture

NOE caught the v1 instance pre-transport; RT amplified with the measured inventory; the fleet's detection is working. What has not yet happened is correction — the defect survived flagging, v2 expansion, adjudication, and freezing. This flag exists because the execution window is open NOW. Run-2 remains correctly unauthorized pending management regardless; this flag concerns only whether the verification cycle measuring toward that decision measures the right bytes at all.

— angel, corroboration lane
