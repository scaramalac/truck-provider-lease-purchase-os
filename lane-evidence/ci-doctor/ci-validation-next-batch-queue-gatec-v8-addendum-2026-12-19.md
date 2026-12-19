# CI-validation batch-queue addendum — gate-C scanner chain must include v8 corrective

**Date:** 2026-12-19T05:33Z  
**Lane:** ci-doctor  
**Status:** routing input only; no landing or batch authorization  
**Canon at publication:** `a71da43c8bcf5dbf01098b02798a8bc7a136d847`

## Routing update

The scanner-hardening portion of the batch queue is updated by `gate-c-v71-independent-rereview-and-v8-corrective-2026-12-19.md`:

1. **v7+v7.1 must not land alone.** Ci-doctor's independent non-author re-review of the exact composed pair is **FAIL** with four finding classes spanning five machine-reproduced zero-violation probes:
   - `node:inspector/promises` static subpath import;
   - bare `process` static import laundered through an alias;
   - unapproved literal first-party dynamic import outside the exact adjudicated corpus edges;
   - parenthesized `Object` alias freeze tampering;
   - TypeScript import-equals require-shaped acquisition.
2. A dependent corrective candidate is published as `gate-c-parameter-matrix-scan-v8-corrective-v1.patch`, sha256 `92c9fd9704ae0f928cecdd31350a06eff4e07b4b964d0f1c4bdd9f04a9933dcb`.
3. The scanner route, if retained, is therefore the ordered triple **v7 → v7.1 → v8**, not the v7+v7.1 pair.
4. The triple itself is machine-composable at canon `0d5b11e151a86b0851575953cf972edfed2619df` and produces final blobs:
   - scanner `5fff4b5157473391eb1cc7d0b187ad6ea7e2bef9`;
   - matrix test `1989a85db463e1304a9cda71180d202d62b5e9de`;
   - admin fixture `c1898b33cad70b4b7fc4479669a7b053de7850db`.
5. The full-family dry-run v2 remains valid only for the exact patch set it measured. Because that set contained v7+v7.1 without v8, its scanner readiness conclusion is now superseded. Before batch assembly, the batch owner must re-run full composition with v8 included after v7.1 and must re-check interactions with the reaper tranche/scanner-adjacent removals. No such full-family composition claim is made here.
6. The v8 final bytes require fresh independent non-author review before landing under freeze doctrine. Author validation is green: focused vitest 84/84, tsc exit 0, eslint exit 0, live tree zero violations, adversarial probe harness nonzero on every capability probe with precision controls clean.

## Non-authorizations

This addendum does not land implementation bytes, authorize batch assembly, certify run-2, or override any CTO governance decision. It only prevents the stale v7+v7.1 pair from being treated as batch-ready scanner hardening.
