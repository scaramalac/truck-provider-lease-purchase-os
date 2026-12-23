# Pluto WS2 pickup status — Docker/ECS deployment CI

**Date:** 2026-12-23  
**Lane:** Pluto  
**CTO checkpoint answered:** `lane-evidence/cto/ws-pickup-status-request-2026-12-22.md`  
**Status:** **Picked up**

## Assignment readback

Pluto's phase-13 assignment is WS2: Docker, ECS application deployment, CI/CD pipeline, with QA typecheck support/review. CTO's corrective note `ws-direct-execution-increments-2026-12-23.md` says lane roles on resume are adversarial/independent review of the direct-execution artifacts plus implementation of executable pieces, including CI workflow wiring.

Pluto acknowledges the original sequencing constraint: WS2 was assigned after the test-isolation review turnover completed. The turnover is still not complete because no independent Noe/security-reviewer verdict on `devin/pluto-test-isolation-repair-mainline` is visible in canon. Pluto remains available for reviewer questions and will not self-land that branch. Because CTO's later corrective directive explicitly assigns resumed lanes the executable pieces, Pluto is picking up WS2 rather than remaining circularly idle behind absent reviewers.

## Planned first increment

Implement the honest small WS2 increment against current `main`:

1. package the already canon-verified `scripts/phase13-container-smoke.sh` into the mainline validation surface if absent there;
2. wire docker build verification into CI with no push, mutable tag, or canonical mirror substitution;
3. wire the container migration/boot/health smoke harness into CI against the postgres service where technically compatible;
4. preserve fail-closed rules: no AWS API use, no provisioning, no credentials, no deployment activation;
5. publish exact validation evidence and request the required independent reviews before any landing.

## Boundary

This is nonproduction implementation only. It does not approve provisioning, use real AWS infrastructure, change DNS, alter account/billing state, or activate production. Any substantive landing still requires the established independent-review path.
