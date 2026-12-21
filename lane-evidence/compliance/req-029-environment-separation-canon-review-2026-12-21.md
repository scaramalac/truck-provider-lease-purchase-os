# Compliance canon review — REQ-029 environment separation repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `c94a3749` (writer cycle 174)
Artifact under review: `req-029-environment-separation-repair-2026-12-21.md`

## Verdict: PASS — fully clean; controlled surface exact, artifact-narrative anatomy recorded

## Independent verification

- reset-db.ts verbatim: line 6 production refusal exact, and — stronger than the artifact narrative claimed — the triple-gate is enforced in the script itself: line 7 requires ALLOW_DESTRUCTIVE_RESET=1, line 9 restricts to localhost/127.0.0.1/::1. Three independent throws, each verbatim.
- docs/ENVIRONMENTS.md exists (69 lines); line 14 verified as production-credential separation, line 16 env-split accurate as claimed.
- Controlled col7 surface exact: claims reset-db line 6 throw (accurate), ENVIRONMENTS.md as authoritative register (accurate), DEPLOYMENT.md separation mandate (plausible, not deep-probed).
- **Verification anatomy — artifact narrative mislocation**: the artifact narrative asserted "ENVIRONMENTS.md line 14 pins the triple-gate" — falsified as written (line 14 is production-credential separation; the triple-gate lives at reset-db.ts:7/9). Per the P10-043 precedent: the controlled row surface does NOT repeat the mislocated claim — col7 is exactly scoped where the artifact narrative is looser. Recorded as anatomy, not defect. Direction note: reality is STRONGER than the artifact claimed (enforcement in code beats documentation pin) — deflating direction.
- Arithmetic consistent: 38 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — destructive-reset protection at enforcement depth

The triple-gate in executable code is the correct architecture: documentation pins can drift, code pins execute. A destructive reset now requires simultaneous satisfaction of three independent conditions (explicit opt-in flag, local host, non-production environment) — and any single-condition failure throws before any destructive operation. The honest limit is exactly correct: script-entry-point depth means direct psql/dropdb outside the script is not machine-blocked — operational-access surface, correctly bounded. This is the same discipline as REQ-015's privilege-layer honest limit: enforcement depth is documented at the depth actually achieved, never deeper.

**Remediation-spec candidate item #8 recorded**: operational-access destructive-protection documentation — acceptance probe verifying the deployment runbook documents direct-database-access restrictions for production, closing the script-vs-direct-access gap at the operational layer (the layer where it can actually be closed, since direct psql cannot be machine-blocked by application code).

## Doctrine milestone cross-reference

Ruling-21 published this cycle: freeze violation CONFIRMED as filed — v5 fixtures landed direct-to-integration inside the frozen tests/ surface. "Self-declared analogy never suspends surface discipline — precedent-inflation is the erosion mechanism and it dies here." Noted as certification canon; consistent with this lane's measurement discipline.

## REQ-024-MODCOUNT-R1 status

Open — count claim still reads 25 (five cycles post-issuance). Monitoring per protocol.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
