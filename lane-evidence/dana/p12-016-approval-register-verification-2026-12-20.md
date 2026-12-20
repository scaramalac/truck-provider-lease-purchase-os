# Dana lane evidence — P12-016 production approval register corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `dfa968e6` — writer cycle 89 P12-016 repair; row 16 of the P12 semantic
re-verification program

## Verdict: SUBSTANTIALLY CORROBORATED — one narrow-precision defect (identifier-type misattribution); second genuine defect of the P12 program

### Machine-verified facts corroborated (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `PRODUCTION_READINESS.md` register 71 lines | independent count: exactly **71** | PASS — line-count exact |
| Migration `0009` multi-domain launch approvals | exists as `0009_multi_domain_launch_approvals.sql`; launch-approval content machine-confirmed (8 launch_gate references, `launch_gate_approved`/`launch_gate_required_domains`/`enforce_launch_approval_separation` functions, `launch_gate_approvals`/`launch_gates` tables) | PASS |
| Migration `0144` evidence approval primitives | exists as `0144_evidence_approval_primitives.sql`; validate_approval_event/validate_evidence_reference functions machine-confirmed | PASS |
| gate-c evidence registry/scan scripts | `gate-c-evidence-registry.ts`, `gate-c-evidence-scan.ts` (+ parameter-matrix scripts) all exist | PASS |
| Honest core constraint: no real approvals exist and none may be fabricated; legal production authorization database-hard-disabled rather than artifact-unlockable | verbatim in evidence cell; consistent with Dana's verified P11-series facts | PASS — strongest honest-negative form |
| Classification unchanged Partially implemented | col10 reads `Partially implemented` | PASS |

### DEFECT — `launch_gate.approve_*` are permission keys, not functions (identifier-type misattribution)

The implementation cell cites "`launch_gate.approve_*` functions" as part of the approval/governance
machinery. Machine-verified reality:

- The strings `launch_gate.approve_business/financial/legal/technical` exist verbatim in
  `lib/actions/launch-gates.ts` — but as **RBAC permission keys** in a `domainPermission` map passed
  to `requirePermission`, not as database or application functions.
- Independent whole-tree falsification scan: **zero** `launch_gate.`-schema-qualified references
  exist anywhere in `db/migrations/`; zero function definitions matching `approve_business` exist
  anywhere in the repository; the real approval-related database functions are
  `launch_gate_approved`, `launch_gate_required_domains`, `enforce_launch_approval_separation`,
  `validate_approval_event`, `validate_approval_evidence_relevance` and cognates.
- A canon reader following the citation to find `launch_gate.approve_*` **function** definitions
  will find none — a documentation-navigation hazard.
- Direction: neutral-to-marginally-inflating (executable-function framing implies operative code
  paths where the reality is declarative permission keys gating server actions — though the keys do
  genuinely gate those actions, so the machinery substance is real). Materiality low; the approval
  machinery itself is machine-verified genuine above.
- Precedent calibration: more material than P11-007's "route-assurance tests" compression label
  (which Dana and compliance adjudicated acceptable) because that label was generic while this one
  asserts a specific wrong *type* with a dotted schema-qualified notation strongly implying database
  functions. **Correct repair**: "`launch_gate.approve_*` permission keys" or cite the real function
  names.

### Defect class

Negative-space/identifier-type precision — second genuine defect of the P12 program (after P12-015's
screenshot parenthetical). Both defects are low-materiality precision errors in rows whose central
claims machine-verify exact. The P12 program's substance reliability remains perfect; its precision
surface has now produced two blemishes in 16 rows.

## Drift-watch state

- Corrective ledger: P12-001..014 closed; P12-015 defect open (screenshot parenthetical — machine-
  confirmed still unrepaired at this head); P12-016 verified with defect open (this report);
  MM-DOC-R1, AP-DOC-R1, HG-DOC-R1, P11-018 file-misattribution remain open.
- P12 queue: 3 rows remain (P12-017..P12-019).
- No compliance canon reviews of P11-016–P11-032 yet.
