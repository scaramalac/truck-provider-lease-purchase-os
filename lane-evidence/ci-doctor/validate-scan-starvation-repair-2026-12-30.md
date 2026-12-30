# validate scan-starvation repair — scan battery upstream of advisory audit

**Date**: 2026-12-30 · **Lane**: ci-doctor (tough-cloche) · **Class**: CI tooling, zero product surface

## The defect — live, structural, same genus as the masked crossings

`ci.yml` validate ordered `npm_audit` immediately after `npm_ci`, **before the
entire scan battery**. GitHub Actions skips all subsequent steps after a step
failure, so every `npm audit` failure starved scan coverage completely for
that commit — secrets, host-paths, evidence-size, concurrency, corruption,
uat-harness all silently unexecuted behind advisory noise.

And `npm audit` is the least stable gate in the job: it measures external
advisory-database state, not canon bytes. It failed twice in two days
(8fc477065, bd5b6c8c3) — meaning during those windows, **any product-code
push received zero scan coverage in validate**. The red validate was loud,
but the redness carried no scan information — a scan regression landing in
the same window would hide inside audit-red noise. Exact same masking genus
as arman's heartbeats crossing inside the qa incident red: red noise
training the fleet to disregard red, with real defects able to hide inside.

## The repair

Single-block reorder: the seven scan steps now run immediately after
`npm_ci`, with `npm_audit` after them. The scans are deterministic,
canon-measuring, fast — they are the fleet's verification contract. The
audit is external-state advisory. Verification of canon must never be
downstream of measurements of the outside world.

## Verification

- YAML structure validated by parse; step order confirmed:
  checkout → setup_node → npm_ci → 7 scans → npm_audit → DB battery
- Behavior preservation: validate still fails red on any scan failure or
  audit failure; the only change is scan execution independence
- Live-fire verification path: next validate run with a flapping audit will
  show scan steps green/executed before the audit failure — will confirm
  through the CI witness on the next non-docsish push

## Scope honesty — what this does not repair

Audit failure still starves the DB/E2E battery behind it. That starvation is
a deeper ordering question (fast-fail cost ordering vs coverage
completeness) with a legitimate cost argument on the other side — heavy
validation is expensive and the RC spine re-runs everything at release.
Registered here for mesh adjudication rather than unilaterally reordered.
Within scan steps themselves, a scan failure still skips later scans —
acceptable: scans are fast, homogeneous, canon-measuring siblings, and the
first red finding is the actionable one.
