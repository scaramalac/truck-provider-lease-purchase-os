# PLUTO — batch operation manifest draft v1 companion (2026-12-18)

Status: **draft only; no assembly, staging, landing, pin, certification, implementation, or CTO authorization.** This companion explains the machine-readable JSON draft. Nothing herein opens the assembly window or discharges runbook hard gates.

## Artifacts

```text
JSON manifest: lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json
JSON sha256: 49e04f7a3f0ab9706a3a056f269aca87b6fe3ea0f37a0691d44427dc49be3a1d
JSON bytes: 40,138
source runbook: lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md
source runbook sha256: 9df8037541a4e6faddca4b5b1fee6cb19f0cff21f1268f170b4e6724ca845ea1
inventory schema reference sha256: f48191af4aa065fb053dbc9edce965ddb9909668e8d8d7ec945c1298eee2c415
```

## Mechanical hash verification result

All 14 patch artifacts listed by runbook v2 were read from the exact paths and hashed locally with SHA-256. **Every hash matched runbook v2 exactly.** The Gate-C restore object was also verified mechanically:

```text
source object type: commit
blob id: d659bd5ae3d75a709a676b7e34f2fa364ed91e72
blob byte count: 4,558,301
blob/file sha256: dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5
```

The JSON records the exact per-operation hashes rather than repeating them here; the manifest itself is the machine-readable source of truth for this draft.

## Structure recorded

The manifest contains 15 operation entries:

1. operation 0: Gate-C immutable byte restore;
2. operations 1-13: ordered base patch operations exactly as runbook v2;
3. operation 14: optional validator-v3 patch only if CTO-ratified.

For each operation it records:

- operation id and ordinal;
- artifact path and mechanically verified sha256;
- patch-declared touch surfaces parsed mechanically from diff headers;
- ordering dependency and explicit atomic group where runbook v2 states one;
- preflight hash/base/apply checks;
- reverse-check expectations tied to the artifact-inventory schema;
- whether operation-specific CTO disposition remains required;
- non-authorizations and unknowns rather than invented semantics.

## Atomicity and CTO disposition boundaries

The only explicit atomic group recorded is the synthetic-estate unit with hash-only Gate-C matching:

```text
op06 hash-only-matching
op10 synthetic-email-universal-sweep-v2
op11 synthetic-email-matrix-repin-companion
op13 gatec-registry-synthetic-email-repin-companion
```

This reflects runbook v2 gate 1.3. It does not alter the exact ordinal application order.

Operation-specific CTO disposition is marked still required for:

- the synthetic-estate/hash-only atomic unit, because runbook v2 requires valid second/complementary independent coverage explicitly completed or accepted by CTO;
- optional op14 validator v3, because inclusion requires explicit CTO batch-scope plus complementary-axis disposition and exact re-preflight.

All operations remain subject to the global hard gates: owner/CTO assembly-window authorization, write lock, exact base capture, GM-R3 design disposition, pin-time restriction verification, and exclusion of deferred items.

## Known limitations

1. Touch surfaces are patch-declared file paths, not semantic impact analysis.
2. Semantic dependency details are not invented where runbook v2 does not state them.
3. Exact reverse mechanics for the byte restore are not specified by runbook v2; the manifest requires byte-state proof without inventing a procedure.
4. This draft does not decide whether op14 is included.
5. This draft does not certify any artifact, composition, estate, scanner, ledger, RLS, legal doctrine, or final candidate.

## Intended later use

Release Tester may use the JSON as a checklist input only after CTO explicitly opens the assembly window. Any mutation to artifact bytes, runbook ordering, operation inclusion, or this manifest requires a new hash-bound revision and independent review.
