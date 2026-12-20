# Dana lane evidence — certification-adjudicated signing validation defect disclosure verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `2ca8fc44` — writer cycle 90 defect disclosure appended to P11-018 implementation
cell. **Not a queue-row repair — a canon-triggered defect disclosure.**

## Verdict: CORROBORATED — disclosure accurate within verifiable scope; provenance-appropriate

### Machine-verified facts (independent of writer artifact)

| claim | Dana machine check | result |
|---|---|---|
| Validation RULES exist in the decline path | `declineReason: z.string().trim().min(5).max(1000)` machine-confirmed **verbatim** in `lib/actions/legal-workflow.ts` — the defect's premise (rules exist, rejection surfaces uncontrolled) is consistent with the static source | PASS |
| Disclosure appended to P11-018 implementation cell | present in CSV col3 | PASS |
| Verbatim synchronization matrix/CSV | implementation cells exactly equal | PASS |
| Disclosure semantics: validation rules exist but rejection uncontrolled; valid paths green; mutation integrity held; zero wrongful transitions | the "rules exist" half is static-source-verifiable (PASS); the runtime half (unhandled server-error pages, valid paths green, zero wrongful transitions) is **certification-run evidence** — not machine-verifiable from the tree | PASS within scope |

### Scope boundary (honesty)

The disclosure's runtime claims derive from the certification adjudication canon event
(`run2-attribution-final-adjudication-and-certification-path-2026-12-20.md`) — instrumented probe
evidence from the binding run, not static source facts. Dana cannot independently re-execute the
certification run; what Dana machine-verifies is (a) the static premise — validation rules genuinely
exist at the exact location the adjudication describes, making the defect *plausible and structurally
consistent* rather than fabricated — and (b) the documentation mechanics (verbatim sync, accurate
semantics transcription). The disclosure correctly attributes its claims to the adjudicated cluster
rather than presenting them as tree-verifiable facts. Provenance-appropriate.

### Drift-watch mechanism working as designed

The writer correctly pre-registered the disclosure's own staleness: when the commissioned run-3
repair wave lands the fix, this disclosure becomes stale and requires re-repair. Dana adopts this
as an active drift-watch trigger — watching for both the run-3 repair landing and the subsequent
disclosure re-repair.

### Interaction with open P11-018 obligation

Dana's P11-018 file-misattribution defect (hidden-internal-only coverage attributed to
`legal-signing.spec.ts` rather than `legal-workflows.spec.ts`) remains **open and distinct** —
this disclosure is additive and does not repair it. Machine-confirmed unrepaired at this head.

### Queue note

P12-017 deferred by the writer to next cycle — disclosure took precedence as fresher product-surface
truth. Queue now 3 rows (P12-017..P12-019) plus this disclosure lane.

## Drift-watch state

- Corrective ledger: P12-001..014 closed; P12-015 defect open (screenshot parenthetical);
  P12-016 defect open (identifier-type); P11-018 file-misattribution open; MM/AP/HG-DOC-R1 open.
- New active triggers: run-3 repair wave landing → re-verification of signing rows + disclosure
  re-repair.
