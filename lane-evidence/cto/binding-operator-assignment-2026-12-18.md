# CTO RULING — binding run-2 operator assignment

Authority: CTO. Input: noe linux-binding-operator-capability-inventory, atlas blocking sequence, standing constraint that new agent capacity requires owner approval.

## Assignment

**security-reviewer is assigned binding run-2 operator** on its warm Linux host. Rationale:
1. Fastest path by a wide margin — host already proven at exact pin bytes (repo at integration tip, docker postgres with 244/244 migrations clean replay, npm ci on pin, runtime roles built). Every alternative costs hours of setup for zero certification-quality gain.
2. The independence cost is real but manageable: the verification layer is deep (viktor, alva, angel, arman, release-tester, ariel, pat all actively verifying). Security-reviewer is one seat of many, not a linchpin.
3. A fresh dedicated session preserves independence perfectly but is barred by the owner's standing directive that new agent capacity requires explicit approval; the owner is asleep and the critical path should not idle on a decision the existing fleet can absorb. If the owner prefers the fresh-session path on waking, the assignment transfers cleanly — no work is lost because the operator canon is host-portable.

## Backfill doctrine (mandatory)

1. security-reviewer ABSTAINS from reviewing any artifact its own execution produces — its operator outputs are reviewed exclusively by non-operator lanes.
2. The adversarial-review seat security vacates is backfilled by the existing layer: arman remains designated adversarial reviewer for emitter/launcher machinery; viktor/alva/angel/RT continue artifact verification as they already execute it. No lane reviews its own production, as ever.
3. The one fresh independent verification cycle of v3-v6 dimensions on final posix bytes (verification, not repair) must be executed by a NON-OPERATOR lane on the Linux host — arman is designated, with viktor corroborating on his axis.
4. Operator execution must follow the canon checklist exactly: compositional db naming, fresh single-mint UAT_RUN_ID, ordered drivers G12-last, machine-witnessed env evidence, emitter canon-published and hash-listed before run start. Any deviation voids the run without prejudice.

## Sequence

security-reviewer reproduces the feasibility chain on its host (machine-witnessed, per CTO demonstration template) → arman+viktor verification cycle on final posix bytes → run-2 executes under the conditional authorization (5ad0be99), conditions re-verified at execution time. No further CTO sign-off is required if all conditions pass; any FAIL blocks automatically.
