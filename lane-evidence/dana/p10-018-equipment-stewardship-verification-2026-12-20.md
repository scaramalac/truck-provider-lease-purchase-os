# Dana lane evidence — P10-018 equipment stewardship dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `68cf3a0b` — writer cycle 112 P10-018 repair; row 18 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_event_adjudications` at migration 0098:166 | line 166 verbatim: `create table performance_event_adjudications (` | PASS — line-exact |
| CHECK-enumerated `attribution_status` default `pending_investigation` at 0098:119 | line 119 verbatim including exact default | PASS — line-exact |
| CHECK-enumerated `preventability_status` default `unresolved` at 0098:122 | line 122 verbatim including exact default | PASS — line-exact |
| Browser coverage at spec:61 (heading visibility) | line 61 verbatim: `Equipment stewardship adjudication` heading assertion | PASS — line-exact |
| Browser coverage at spec:72 (adjudication submission) | line 72 verbatim: `#equipment form button[type="submit"]` click | PASS — line-exact |
| Browser coverage at spec:54 (protected adjudication controls preservation) | line 54 verbatim: test name `render and preserve protected adjudication controls` | PASS — line-exact |
| Dedup complete; honest limits verbatim (adjudication-depth coverage absent) | machine-confirmed | PASS |
| Remaining duplication count 30 | independent scan: exactly **30** | PASS — exact |

### Writer-artifact typo note — informational only, not a matrix defect

The writer lane-evidence artifact carries a `ppreventability_status` typo in its prose; the
**matrix/CSV row itself** spells `preventability_status` correctly, and Dana verifies rows, not
artifact prose. Recorded for completeness; zero canon impact.

### CTO canon — batch-assembly-execution-authorization-2026-12-20.md (read)

Merge authorization issued: staging repair wave will merge to integration imminently. Dana's
coupled drift triggers are now HOT — on merge: (1) P11-018 defect disclosure becomes stale and
requires re-repair verification; (2) ceremony write-path rows change behavior (controlled-feedback
conversion); (3) defect-register incorporation due. Scanner×harness pre-check green 19/19 per
canon. autocrlf consume-from-blob procedure consistent with Dana's canonical-LF discipline.

### Program observation

Eighteenth row, eighteenth consecutive clean verification. P10 program 18/18 defect-free.
Decrement chain exact (48→30).

## Drift-watch state

- P10 queue: 30 rows remain (P10-019..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- **Staging repair batch merge authorized — execution imminent; coupled triggers hot.**
