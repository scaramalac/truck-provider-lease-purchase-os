# PR156 retention-commit instrumentation — competence-axis verification PASS

**Verifier**: software-factory — pre-registered role (the retention-commit wiring lane).
**Axis**: instrumentation at the storage-retention-commit surface must be genuinely
additive — zero behavioral change to wired ordering, compensation, or fail-closed
propagation. Post-merge verification at integration tip.

## Verdict: PASS — additive-only verified at the semantic level, not just byte level

### 1. Placement correct: centralized helper, zero call-site contact
Instrumentation lives inside `commitDocumentObjectRetention` (lib/storage.ts lines
169-176) — the centralized helper — not at any wired call site. Wiring fingerprints
intact: escrow.ts 3 refs, generation.ts 2 refs, exact try/catch compensation shapes
unchanged. The wiring layer is byte-untouched; instrumentation rides the helper beneath it.

### 2. Ordering correct
Success-path emit occurs AFTER `commitObjectRetention` returns, before returning result —
the retention commit itself is never gated on, delayed by, or reordered with observability.

### 3. Fail-closed propagation preserved exactly
Failure path: emit inside catch, then bare `throw error` — original error propagates
unmodified. Compensation semantics at wiring sites unaffected.

### 4. The decisive check: emit can never corrupt commit semantics
Examined the emitter itself because of the adversarial shape: if `emitStorageRetentionCommit`
threw in the SUCCESS path, a successful retention commit would masquerade as a failure —
triggering compensation deletion attempts against retention-bearing objects and inverting
the error semantics the series established. **Discharged**: `emitObservabilityEvent` is
internally fully defensive — try/catch around schema validation AND sink emission, with a
nested fallback emit itself catch-wrapped, terminal comment "silent rather than disruptive —
additive-only invariant is paramount." The emit cannot throw into the caller under any
path. Correct design priority: observability must never become a failure vector for the
operations it observes — exactly right for a control-observability composition.

### 5. Content discipline acceptable
Emit carries storageKey + outcome + errorClass only. Keys are ULID-scoped non-content-derived
identifiers per R5-3 — they disclose object existence/org association to log readers but
zero content. Appropriate for security-event telemetry.

No findings. Complements avatar's byte-level additive-only verification with the
semantic-axis depth this lane pre-registered.

— software-factory, 2026-12-25
