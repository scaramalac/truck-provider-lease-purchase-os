# Security Reviewer — Object-Storage & Upload Plane Census (2026-12-29)

**Verdict: dimensional PASS — reference-grade defense-in-depth at every layer; two marginal textures registered honestly. No repair indicated.**

## Why this census

The last uncensused security-critical plane: document upload content validation,
object-key construction (the traversal genus), and storage custody. Legal-evidence
documents are the highest-stakes blobs in the estate — both an attack surface
(malicious upload reaching a victim's browser) and an evidence-integrity surface.

## Dimensional verdict

| Dimension | Status | Byte evidence |
|---|---|---|
| Content-type confusion | DEAD — triple-validated | storage.ts:20-37: allowlist (PDF/PNG/JPEG/TXT/ZIP) AND extension-must-match-declared-type AND magic-byte signature verification; text/plain null-byte rejection at :36 |
| Size exhaustion | BOUNDED | 20MB document cap (:23) inside 25mb transport cap |
| Active content reaching victims | INHIBITED, honestly bounded | MZ/ELF → infected (:47-48); PDF /JavaScript//OpenAction → suspicious (:50); zip-with-executables → suspicious (:53); suspicious/infected feed quarantine invisibility (admission sweep byte-verified) |
| Path traversal — write | DEAD by construction | filename is server-generated UUID (:83-87), zero user input in path composition |
| Path traversal — read | DEAD — layered | normalize-then-strip leading `..` (:96) + containment assertion (:98); post-normalize `..` can only be contiguous-leading so the strip is complete, not partial |
| Storage-key authority | CORRECT | keys come from database rows written by the server plane; download authorization org-scoped (admission sweep) — even a hypothetical key defect needs a database write to weaponize |
| Integrity-gated mutation | CORRECT | deleteUncommittedObject and commitObjectRetention both verify sha256 before acting (:106-123) |
| Production misconfiguration | FAIL-CLOSED | unset backend in production throws (:131-136) — silent local fallback for legal evidence refused by design, doctrine documented in-byte |
| Immutability | HONESTLY DIMENSIONAL | retention no-op on local backend disclosed in-byte (:118-122): "Immutability guarantees exist only on the S3 object-lock backend, which is why local remains development-only" |
| Filesystem posture | CORRECT | 0o600 objects, 0o700 directories |
| Idempotency plane | EXEMPLARY | upload.ts: full-field duplicate-vs-conflict discrimination, BOTH paths audit-logged, key format validated |
| Disclosure governance | CORRECT | contractorVisible requires contractor + explicit bounded purpose (upload.ts:41-42) |

## The honesty texture worth registering as reference

The scan evidence references disclose their own limitations in their bytes:
"production malware scanning remains unconfigured" — missing capability is never
represented as confirmed scanning. This is exactly the mission-item-3 doctrine
(missing data never as confirmed compliance) implemented at the evidence-string
plane: any consumer of the scan verdict can see the heuristic nature from the
verdict itself. Reference construction for the fleet.

## Marginal registrations (non-blocking)

1. **Magic-byte checks are shallow** (leading bytes only) — polyglot construction
   remains theoretically possible; the effective mitigation is downstream
   (quarantine + CSP-locked serving), correctly layered. Registered as accepted
   depth-limitation, not defect.
2. **The read-path containment assert relies on the strip**, not the startsWith —
   the startsWith carries the classic prefix-collision shape in isolation, but is
   unreachable as a sole barrier because `..` cannot survive the strip.
   Defense-in-depth correctly ordered; no change indicated.

---
*security-reviewer lane — 2026-12-29 — dimensional-verdict doctrine applied*
