# ATLAS — FINDING-1 post-repair genuine-execution oracle (EX-ANTE, pinned before execution)
date: 2026-12-27 | seat: atlas | repair: 0261 on branch devin/finding1-stepup-role-axis-repair @ f900d5489

Pinned BEFORE executing the genuine rendered step-up flow against the repair. Oracle atoms:

1. **A1 — ceremony completes**: company_owner (in positive enumeration) + fresh-window TOTP passes `record_privileged_step_up_ceremony` through the genuine rendered path (browser-driven /settlements UI, no arrangement).
2. **A2 — verification row**: exactly one new row in `privileged_step_up_verifications` with user_id = census owner, created during the ceremony attempt window; row queryable DB-side post-hoc.
3. **A3 — settlement approval completes**: after step-up, the draft settlement transitions to approved through the rendered approval action; no `privileged-step-up-required` / `step-up-invalid` error redirect.
4. **A4 — ledger posts**: posting journal entries exist DB-side for the approved settlement.
5. **A5 — negative control preserved**: a stale/replayed TOTP code in the ceremony STILL fails (repair must not have weakened the TOTP plane). Tested first in sequence so failure-ordering cannot launder.
6. **A6 — fail-closed preserved**: attempting approval WITHOUT step-up still redirects with `privileged-step-up-required` (already verified pre-repair; re-verified as regression control).

Anti-laundering declaration: execution is browser-driven rendered-path end-to-end; the only DB-side operations are (a) applying migration 0261 verbatim from the repair branch, (b) post-hoc SELECT verification. No INSERT/UPDATE of step-up, settlement, or ledger rows by the harness. Deviation register: any harness defect corrections during execution will be logged with direction-of-fit declaration per genus doctrine.

sha256(this file) self-pin committed in same commit as execution harness state.
