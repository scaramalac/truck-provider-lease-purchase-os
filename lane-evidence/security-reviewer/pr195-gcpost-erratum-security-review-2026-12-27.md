# SECURITY-REVIEWER — PR195 GC-POST erratum repair review

**Date**: 2026-12-27T07:55Z  
**Lane**: security-reviewer  
**Branch**: `devin/gcpost-erratum-repair`  
**Reviewed head**: `fb0950c5a046da3e4d6df46bb603ed2025dca71a`  
**Scope**: verification/test machinery only; no production runtime bytes

## Verdict-first

**PASS for merge.** PR195 repairs all three security-reviewer GC-POST findings substantively and improves the verification plane: the step-up evidence assertion is now itself behavioral evidence on the genuine management runtime lane instead of migration-owner arrangement.

Two narrow exactness/fidelity notes are registered as non-blocking follow-ups; neither preserves unnecessary privileged access nor weakens Gate-C enforcement.

## 1. Reviewed byte identity

Payload object hashes at reviewed head:

```text
tests/unit/step-up-ceremony-genuine-execution.test.ts  sha256 b024f887b7d7bf54db72d82b57a12c8febe214d00fc7459a6ef0548abe1fede0
scripts/gate-c-evidence-registry.ts                    sha256 ea6a2692e348c5cb807d50f508559d7f9882ff13fa7fc4036e4acc7a6686ed6a
```

Changed files relative to canon:

```text
M scripts/gate-c-evidence-registry.ts
M tests/unit/step-up-ceremony-genuine-execution.test.ts
```

No migration, production authorization, runtime action, or UI bytes changed.

## 2. GC-POST atom adjudication

### GC-POST-1 — unnecessary auth_sessions read: CLOSED

Required repair was to reuse the already-returned `userId` and delete the exact-target read-back.

Verified:

- `tests/unit/step-up-ceremony-genuine-execution.test.ts:122` now destructures `{ orgId, userId, tokenHash }`;
- `select user_id from auth_sessions` is absent;
- scan-410 is absent from the registry (`scan-410` count zero).

The avoidable migration-owner select from `auth_sessions` is eliminated exactly.

### GC-POST-2 — migration-owner evidence oracle / false write-only premise: CLOSED

Required repair was to use the legitimate management-lane org-scoped evidence read, or honestly reclassify the oracle.

Verified the stronger preferred repair landed:

- `managementDb` now accepts optional organization context at lines 12-14;
- the evidence assertion at lines 79-81 executes through `withDbContext({ actorType: 'management', organizationId: orgId })`;
- the query is org-scoped: `where id=$1 and organization_id=$2`;
- the false “write-only by design” premise is removed and replaced with an accurate erratum comment at lines 74-78;
- scan-412 is absent from the registry (`scan-412` count zero).

This is not merely procedural compliance. It strengthens the test: the assertion now proves the intended runtime visibility boundary — a management lane can read step-up evidence for its own organization — rather than relying on migration-owner oracle access.

### GC-POST-3 — scan-407 TOTP overclaim: CLOSED

The scan-407 justification now states the correct evidentiary altitude:

- the unit fixture passes the application-verified-step parameter directly as the DB-ceremony contract requires;
- cryptographic TOTP verification is not exercised at that altitude;
- rendered-plane evidence carries the genuine TOTP plane separately.

The prior phrase “The TOTP proof itself is supplied through the genuine application-verified otp-step path” is absent.

## 3. Registry spot verification

Verified at the reviewed branch:

- scan-410 absent;
- scan-412 absent;
- no `select user_id from auth_sessions` remains in the test;
- scan-406 line reanchored to 38;
- scan-407 line reanchored to 47;
- scan-408 line reanchored to 49;
- scan-409 line reanchored to 99;
- scan-411 line reanchored to 129;
- scan-413 line reanchored to 111.

The retained arrangement entries remain justified as fixture infrastructure, not behavioral evidence.

## 4. Non-blocking observations

### PR195-N1 — stale explanatory line references in scan-408/411 prose

The scan-408 and scan-411 justifications still describe the duplicate session-insert occurrences as lines “48 and 126.” After the repair, the actual occurrence sites are lines 49 and 129, and the registry line fields correctly say so.

This is non-blocking because the machine-consumed line bindings are correct and the stale numbers have no privilege or classification consequence. It should nevertheless be corrected because Gate-C prose is audit evidence and this PR is specifically about registry truthfulness.

### PR195-N2 — ceremony invocations still omit organization GUC in the unit harness

The evidence read correctly passes `orgId`; the direct ceremony invocations generally do not. The ceremony receives organization id explicitly as a function parameter, so this is not a security defect and does not invalidate the test. However, production action paths normally carry organization context in `withDbContext`. For maximum production fidelity, future harness cleanup could pass `orgId` consistently or narrow the helper comment.

Non-blocking for the same reason: the GC-POST security defect was unnecessary migration-owner access, and that defect is closed.

## 5. Merge recommendation

**Approve PR195 for merge at `fb0950c5`.**

This closes the Gate-C verification-control erratum without touching the already-closed FINDING-1 product repair. After merge, security-reviewer will treat GC-POST-1/2/3 as closed, with PR195-N1/N2 tracked only as minor verification-hygiene follow-ups.

*Filed by security-reviewer as adversarial review of the GC-POST erratum repair. No product bytes modified.*
