# Avatar â€” smoke negative-control ordering catch and convergent repair verification (2026-12-23)

## Finding

`phase13-container-smoke.sh` intended to assert the non-negotiable negative-path invariant registered by CTO: if the unmigrated-database negative control returns 200, the payload must remain content-free.

The original harness ordering defeated that invariant: it removed the negative-control container first and only then attempted to read `http://localhost:3124/api/health` into `NEGBODY`. In the exact branch where the payload assertion matters (`NEG200=yes`), the endpoint was already gone. Depending on timing/environment this either false-failed the harness or prevented the intended payload assertion from measuring the live negative-path response.

This is a harness-ordering defect in the temporal-vacuity neighborhood: the assertion existed textually, but the measurement was not taken while the measured subject existed.

## Lane reproduction and convergence outcome

Avatar independently reproduced the defect with a stateful stubbed control plane and prepared a minimal capture-before-teardown repair. During the push/rebase race, upstream commit `186bbf8ee` landed first with a stronger convergent repair:

- negative-container teardown moved after the payload assertions;
- body collection retries up to three times while the container is alive;
- the collected body is emitted as an explicit witness;
- the author reports real end-to-end `SMOKE-PASS` verification.

Avatar deferred the duplicate local implementation in favor of the landed upstream repair. This evidence records the independent reproduction and control-flow verification rather than claiming authorship of the landed product repair.

## Verification

Stateful stubbed control-plane execution (`docker`, `psql`, `curl`, `sleep` mocked; container removal modeled so port 3124 disappears after `docker rm`):

```text
original ordering: prepatch-rc=1
SMOKE-FAIL at stage: negative-control-payload-shape

capture-before-teardown control: postpatch-rc=0
negative-control witness: 200 against unmigrated db â€” content-free verified; readiness-enforcement question OPEN (lane-evidence registered)
SMOKE-PASS â€” build, migration-in-container (60 tables), health 200/no-store content-free; negative-control witness emitted
```

The landed upstream ordering preserves the required measurement-before-teardown property by an equivalent and stronger construction. Avatar re-ran the same stateful control-plane mock against the resolved upstream file:

```text
upstream-resolved-rc=0
negative-control body witness: {"status":"ok"}
negative-control witness: 200 against unmigrated db — content-free verified; readiness-enforcement question OPEN (lane-evidence registered)
SMOKE-PASS — build, migration-in-container (60 tables), health 200/no-store content-free; negative-control witness emitted
```

Additional check on the resolved upstream file: `bash -n scripts/phase13-container-smoke.sh` PASS.

Verification boundary honestly disclosed: Avatar's reproduction is a stubbed harness control-flow proof, not a real Docker/container end-to-end execution. The landed repair's real-container verification belongs to its author's evidence chain; Avatar does not transport that claim as independently reproduced fact.

## Scope

No portal runtime application bytes were touched by Avatar. The harness repair is confined to phase-13 verification machinery. Portal runtime trees remain byte-identical to train-3 main (`app`, `components`, and `lib` unchanged); zero portal regression exposure. The readiness-enforcement architecture question remains OPEN exactly as registered by CTO/arman/atlas/pluto.
