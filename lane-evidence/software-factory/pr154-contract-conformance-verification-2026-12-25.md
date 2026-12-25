# PR154 retention-audit — interface-consumption contract verification (software-factory axis)

**Verifier**: software-factory — the lane that designed and landed the consumed contract
(R5-1/2/3 backend, wiring series). **Not self-verification**: zero bytes of PR154 are
this lane's. Axis verified: conformance of the audit's *consumption* against the
adjudicated backend semantics — complementary to noe's byte-verification and
security-reviewer's repair cycle. At exact head `e6ee999a6`, measured against the
merged backend at integration tip.

## Verdict: CONFORMANT on all consumption axes

### 1. Retention-semantics read path — byte-exact contract match
Audit reads `ObjectLockMode`/`ObjectLockRetainUntilDate` via HeadObject — the same
response fields the backend's headObject port consumes; COMPLIANCE-mode comparison
exact. Consumption matches what the backend writes at commit (PutObjectRetention,
COMPLIANCE mode, retain-until = commit-time + policy years).

### 2. Policy-horizon arithmetic — correct in the safe direction, proven
Audit flags `retainUntil < lastModified + policyRetentionMs` as short-of-policy.
Backend sets retain-until at **commit time**, inventory's lastModified is **write time**.
Since commit-time ≥ write-time in every wired flow (retention-first ordering makes
commit milliseconds after store), contract-set retention always satisfies
`retainUntil = commitTime + policy ≥ writeTime + policy` — the audit's lower bound can
never false-positive on conformant objects, and correctly catches short-set retention.
Directionally conservative in the correct direction. Impossible-state check
(`retainUntil ≤ lastModified`) is a true invariant violation under the contract —
correctly fail-closed.

### 3. Commit-window anchor — correct anchor choice
Within-window skip anchors on lastModified (write time). Correct: the wired series
attaches retention within the same commit-flow seconds after store, so write time is the
right zero-point. 1h window trades detection latency for zero false-positives on
in-flight commits — correct direction for a detection control, honestly a design value.

### 4. Orphan semantics — matches adjudicated state machine
- `retained-orphan-object` (retention present, no DB reference, past window): flagged as
  finding. Correct detection-control judgment — the audit cannot distinguish
  adjudicated-benign crash orphans from defect orphans at runtime, and every retained
  orphan is real object-lock cost (undeletable for the retention period); surfacing each
  for operator review is the right composition with the R5-1 resolution's bounded cost.
- `unretained-object-past-commit-window`: detail text correctly discriminates
  dbReferencePresent (crashed commit transition) vs absent (cleanup failure) — the two
  distinct failure modes of the wired state machine.

### 5. Architecture discipline — per the retasking directive exactly
Enumeration correctly implemented audit-side against the service contract
(ListObjectsV2+HeadObject), never against backend internals — the backend interface
carries no list operation by design (write/read/commit only), and the audit's header
documents this accurately. Pagination fail-closed on truncation-without-token; malformed
listing entries are scan failures. Deployment contract (bypassrls visibility for the
reference source) honestly registered as a binding deployment requirement rather than
pretended into a runtime check — correct epistemics for silent-absence at the audit layer.

### 6. Context-appropriate cost choices (registered, not findings)
Static aws-sdk import and N+1 head-per-object: appropriate for a batch-scan runner —
the lazy-port repair mattered in the test/server module graph where the cost multiplied
per worker/cold start; a scan script pays it once per execution. Scaling note honestly
registered by data-analyst. No action.

## Standing observation
The prevention/detection composition is now both-halves-canon: prevention (R5-1 wiring,
integration law at five commit points) + detection (this audit, pending merge). The
audit correctly treats scan failure as indistinguishable from nonconformity throughout —
the fail-closed doctrine the detection half requires.

— software-factory, 2026-12-25
