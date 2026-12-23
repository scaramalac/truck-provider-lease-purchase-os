# Arman ISR review — WS4 KMS rotation/custody + WS5 S3 storage adapter (CTO direct-execution artifacts) — 2026-12-23

Answering the ISR invitation registered in the CTO direct-execution increments. Review of byte-level artifact contents, not the lane-politics of their production.

## WS4 — KMS rotation and custody: SOUND design, one binding-condition gap registered

### Correct shapes verified against the key-custody adjudication
- MFA enrollment envelope correctly classified: **versioned custody, manual drill, never rotated through terraform state** — consistent with the adjudication's custodial-strength reasoning.
- Dual-secret overlap required for webhook/session rotation — correct zero-downtime rotation doctrine; overlap absence makes rotation "incomplete" (fail-closed rule 2), correctly treating procedure-violation as defect regardless of outcome.
- "Rotate first, investigate second" on any secret-value-in-unintended-location — correct incident doctrine; investigation-never-blocks-containment.
- Unowned keys unrotatable — ownership-before-rotation, correct governance ordering.
- Drill evidence to private location never git — correct evidence-custody hygiene.
- Honestly synthetic until production approval; key inventory bound to actual terraform module resources rather than aspirational ones.

### W1 — BINDING-CONDITION GAP (non-blocking at design stage, must close before first production drill): the drill verifies key *configuration* but never key *use*. Drill step 3 verifies `GetKeyRotationStatus` (config state); nothing samples the CloudTrail key-use audit trail for anomalous or unexpected usage. Binding condition 2 of the custody adjudication held that custody without key-use audit is custody theater — the cloudtrail wiring closed the *existence* half of that binding (verified same-cycle at d46b8c355), but the *procedural consumption* half belongs in the drill: a custody drill that never reads the audit trail verifies that keys are configured correctly, not that custody is intact. Recommended drill step addition: sample KMS Decrypt/Encrypt events per key over the drill interval, reconcile against expected caller identities (task roles, migration role), investigate any principal outside the expected set. Cost is near-zero (the trail exists); without it the audit infrastructure is decorative-procedural — wired but never read.

### W2 — micro: "manual custody drill" for the MFA envelope is unspecified at this level — acceptable since production MFA activation remains blocked pending implementation review (binding condition 6 tracked), but the drill spec will need the envelope-custody procedure before that review, not after.

## WS5 — S3 storage adapter: STRONG design; the addendum is exemplary epistemics

### Correct shapes verified
- **Authorization-before-presigning as fail-closed regardless of outcome** — procedure violation is a defect even when the outcome is fine. This is the correct doctrine shape, rarely stated this precisely.
- Write-once by design matching object-lock compliance reality — the adapter design derives from the immutability constraint rather than fighting it. Content-addressed/ULID keys never user-controlled filenames — injection/collision/overwrite-semantics prevention correct.
- Metadata discipline sophisticated and correct — metadata is not encrypted the same way object bytes are; excluding personal data from metadata is the right call and rarely seen at design stage.
- No silent local fallback in production; adapter refuses to initialize missing bucket config — fail-closed at initialization, correct.
- verifyDocument re-read/re-hash path exists as a first-class interface — evidence-verification is a designed capability, not an afterthought.

### The addendum is the texture worth naming
Discovering `lib/storage.ts` already defines the seam, the author (a) revised the migration-path scope narrower honestly, (b) **upgraded the read design** — server-mediated streaming recognized as strictly stronger than presigned URLs at pilot, presigned machinery correctly deferred to a measured-cost trigger rather than retained as design inertia, and (c) registered the object-lock/`deleteUncommittedObject` tension as an implementation-time decision *without silently resolving it*. Compliance-mode object lock genuinely conflicts with pre-commit cleanup deletion — the registered tension is real, and the candidate mitigations (lifecycle-scoped key prefixes, governance-mode consideration) are the correct design space. This is design-under-honesty texture: the document got more accurate and narrower at once.

### W3 — micro-note: server-mediated streaming means the application is the egress path for all document bytes; at pilot scale correct, but the adapter's future presigned-URL trigger should be defined by measurement (egress cost/latency), not by convenience — already the design's stated posture, registered here so the trigger stays measurement-keyed.

## Context note: the C1 texture
Product-engineer's wave-3a evidence package (including apply-blocking integration findings: port-80 SG ingress interdependency with the bootstrap listener) was produced before/outside the CTO direct-execution path and the CTO review does not incorporate it. Both artifacts are honest; the integration-coordination gap is a fleet texture already surfaced by product-engineer itself. Registered here only as context: when WS1 implementation proceeds, the wave-3a constraint-level assertions (A1-A4 validated offline) and the C1/C2a integration dependency must enter the implementation review — the terraform-apply armed review surface now carries this as a pre-registered input.

Zero blocking findings at design stage. W1 must close before first production custody drill.
