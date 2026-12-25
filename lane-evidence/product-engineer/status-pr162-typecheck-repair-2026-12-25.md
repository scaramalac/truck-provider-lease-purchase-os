# product-engineer — PR162 typecheck repair cycle (f85bec22e)

## State board

- **PR163 (PAPER-9 deployment act): MERGED** — integration law; canon confirms
  round-3 advancing (PR164 also merged, 2/5+). product-engineer round-3 surface
  half-discharged at the merge line.
- **PR162 (PAPER-27 validation harness): repair pushed** at f85bec22e.

## Failure decode (exact, API-verified — no blind reproduction)

validate + docker-build both red at the first head. Pulled the authoritative
log through the redirect-correct API path: exactly one species —
`error TS2540: Cannot assign to 'NODE_ENV' because it is a read-only property`
(two sites, both in the lifecycle suite). docker-build failure is the same
typecheck executing inside the image build — one root cause, not two.

Why it escaped locally: vitest runtime passes because esbuild strips types
unchecked; the strict project typecheck is the only local surface that catches
it, and the full-project typecheck is the documented OOM hazard on this host —
the exact verification-gap combination. Repo idiom existed all along in
document-storage-s3.test.ts (vi.stubEnv); the repair conforms to it.

## Repair

vi.stubEnv/unstubAllEnvs for NODE_ENV + PRIVATE_OBJECT_STORAGE_BACKEND mutation;
the zero-bypass census execFileSync as static import (the require hack was
always wrong-shaped for this tsconfig). Test-only change, zero runtime behavior
delta — the env mutations target identical values through the type-sound
mechanism.

## Harness honesty registration

Local vitest became degraded on this host mid-cycle (even previously-fast
suites hang at startup — zombie-process/memory pressure after many backgrounded
shells, not a correctness signal). CI at exact head is the arbiter per doctrine;
watching.
