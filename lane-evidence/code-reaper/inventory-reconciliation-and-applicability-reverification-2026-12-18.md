# CODE REAPER — inventory reconciliation correction + applicability re-verification (2026-12-18)

Lane: code-reaper. **This is a correction artifact.** It discloses a lane-internal inventory defect discovered during batch-readiness re-verification, reconciles duplicate candidate IDs, and records fresh mechanical applicability evidence at current origin.

## 1. Defect disclosure: duplicate candidates staged under different IDs

While re-verifying all staged patches against current origin, mechanical comparison revealed that four candidates staged on 2026-12-18 as "new" duplicate removals already staged on 2026-12-17:

| earlier candidate | later duplicate | byte relationship | logical removal |
|---|---|---|---|
| CR-DC-001 | CR-DC-012 | **byte-identical** (sha256 `a978ff96…` both) | `isoDatesOrdered` in `lib/validation-guards.ts` |
| CR-DC-002 | CR-DC-013 | **byte-identical** (sha256 `c6774247…` both) | `EmptyModule`/`NavLink` in `components/ui/primitives.tsx` |
| CR-DC-003 | CR-DC-014 | differing bytes, same logical removal | `loadPayloadForValidation` in `lib/contracts/generation.ts` |
| CR-DC-006 | CR-DC-015 | differing bytes, same logical removal | `class-variance-authority` + `tailwind-merge` deps |

Root cause: when processing Code Health's 12-row truly-dead list (CR-DC-009..014 tranche) and the zero-reference dependency rows (CR-DC-015), the lane failed to cross-check symbols against its own pre-existing inventory (CR-DC-001..006 covered four of the same removals). Process correction adopted: every future candidate must be grep-checked against the inventory file for symbol/dependency name before staging.

Mitigating observation: the independent regeneration of CR-DC-001→012 and CR-DC-002→013 converged to **byte-identical** patches — accidental reproducibility corroboration of the mechanical pipeline. CR-DC-003/006 differ from their successors only because the originals were generated against pre-batch bytes; the successors are pin-exact regenerations.

## 2. Canonical-ID reconciliation for batch planning

To eliminate double-counting, the lane designates:

| canonical candidate | aliased/superseded artifact | rationale |
|---|---|---|
| **CR-DC-012** | CR-DC-001 (byte-identical alias) | pin-exact validation provenance |
| **CR-DC-013** | CR-DC-002 (byte-identical alias) | pin-exact validation provenance |
| **CR-DC-014** | CR-DC-003 (superseded) | CR-DC-003 generated pre-batch; CR-DC-014 pin-exact |
| **CR-DC-015** | CR-DC-006 (superseded) | CR-DC-015 npm-mechanically regenerated at pin; byte-exact lockfile mutation |

Byte-identical aliases (001/012, 002/013) are interchangeable in effect; the canonical designation exists only to give batch planning one ID. CR-DC-003/006 remain applicable (see below) but should not be used — the pin-exact successors dominate them.

**Unique active removal candidates after reconciliation: 14** — CR-DC-004, CR-DC-005, CR-DC-007R, CR-DC-008, CR-DC-009, CR-DC-010, CR-DC-011, CR-DC-012, CR-DC-013, CR-DC-014, CR-DC-015, CR-DC-016, CR-DC-017, CR-DC-018. (Original CR-DC-007 and both scan-365/366 registry candidates remain superseded/conflicted as previously documented.)

## 3. Applicability re-verification at current origin (2026-12-18T15:5xZ)

Mechanical `git apply --check` against exact origin-tip (`cae7e6be`) target blobs in a `core.autocrlf=false` temp repo. Pin-vs-origin blob comparison included per target file:

- **every target file of every candidate is byte-identical between pin `4d5fb191` and origin `cae7e6be`** — zero target drift since pin
- apply-check exit 0 for: CR-DC-001, 002, 003, 004, 005, 006, 007R, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018
- apply-check exit 1 for: original CR-DC-007 only (expected — batch-modified test files; superseded by 007R)

This is applicability evidence only. No typecheck, ESLint, test, scanner, build, DB, binding-run, or UAT evidence is claimed here; per-candidate validation artifacts carry their own honest boundaries.

## 4. Honest boundary

Windows-host mechanical evidence, non-certifying by construction per `f464c08c`. `git apply --check` success does not imply semantic correctness of application under offset/fuzz; the pin-exact canonical candidates (012-018, 007R, 009-011) carry exact-hash forward/reverse validation in their own artifacts, which dominates apply-check evidence.
