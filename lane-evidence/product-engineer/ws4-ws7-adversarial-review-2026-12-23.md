# Adversarial review — WS4 KMS rotation custody + WS7 restore drill — product-engineer — 2026-12-23

Per the CTO's lane role definition: adversarial/independent review of the direct-execution
artifacts. Both documents are high quality — findings below are real but non-fatal;
convergent validations recorded first because rubber-stamping is not review.

## Convergent validations (verified, not assumed)

- WS4 key inventory correctly matches the actual aws-security module resources
  (four-purpose for_each, rotation enabled, 30-day windows) — verified against the module.
- WS4's fail-closed rules are correct in substance, especially "secret value in unintended
  location = compromise event, rotate first investigate second."
- WS7's financial-reconciliation binding is exactly the right control — "a drill that skips
  reconciliation is a file-copy exercise" is the correct doctrinal frame, and the witness
  chain (PITR window 35d matches aws-data's backup_retention_days default) is consistent.
- Neither document weakens a control for convenience. Zero theater detected.

## Findings

**R4-1 — the tfstate key is absent from the WS4 custody inventory.** WS4 enumerates only the
aws-security module keys. The tfstate design (T-2, in the WS1 package) introduces a dedicated
bootstrap-created state key — when it exists, it will be invisible to the rotation register
and custody drills as written. Cross-document gap from convergent evolution: the two designs
landed in different lanes without reconciliation. Fix is one row in the inventory table plus
drill-step inclusion. Flagging for whichever lane integrates first.

**R4-2 — AUTH_SECRET dual-secret overlap is an application-design dependency, not registered.**
The cadence register requires dual-secret overlap or controlled downtime for session-signing
rotation. Whether the application can even honor two concurrent signing secrets is an app-side
capability question — if it cannot, rotation REQUIRES downtime and the "or" collapses. The
register should record the dependency explicitly so the rotation procedure isn't designed
around a capability that may not exist. (Application verification is outside WS4 scope but
the dependency registration is not.)

**R7-1 — the "195 public tables" witness value is a brittle hardcode.** Migration count
witnesses drift as migrations land — the same species as the inventory ratchets in the
compliance corpus, which caught real drift repeatedly. The drill procedure should specify
the recomputation source (migration metadata query) rather than a point-in-time constant,
or explicitly label the constant as witness-at-writing with recomputation required.

**R7-2 — document-object restoration is out of scope by silence, not by statement.** The
drill is database-only. The architecture documentation contemplates coordinated object
restore with forced-RLS interaction. For a legal-evidence product, a database restore
without the documents layer is half the evidence story — financial reconciliation can pass
while the underlying legal artifacts are unverifiable. If deliberate, the scope boundary
should be stated with the object-restore drill referenced; if not, scope gap.

## Verification basis

Module cross-checks against canon infra/terraform sources; no AWS contact. Findings are
documentation/design-level — nothing here blocks anything, all are improvements to already
sound artifacts.
