# Intelligence authorization census — resumption supplement — 2026-12-27

**Status: ROUND-11 CENSUS REMAINS COMPLETE AND UNCHANGED AT CURRENT CANON. NO NEW EXPOSURE, NO AUTH-C3 REPAIR BYTES, NO CONTRACTOR-BEHAVIORAL PROBE RESULT YET.**

Resumption pin: `dfefd94e103f87062a10076f8ef1532f39bfb49d` (2026-12-26 19:44:50 PST). Prior census artifact: `lane-evidence/security-reviewer/intelligence-authorization-census-round11-2026-12-26.md`, published in `aeecd3c759b6ad92faddbe6680d9926ab31ef795` and reviewed at pin `daf6e09c3a79b830c48304ccf12c87effcf4e943`.

## Current-byte revalidation

Mechanical revalidation at the resumption pin confirms:

- exactly 8 intelligence page files still invoke `requireManagementContext('dashboard.executive.read')`;
- zero `dashboard.executive.read` grant sites exist under `db/migrations` (count `0`); the production-authority absence registered as AUTH-C1 remains unchanged;
- `lib/auth/guard.ts:17` still evaluates union `context.permissions` for management gates; `lib/auth/guard.ts:31` also evaluates union permissions for the contractor gate, which is correct there because contractor authority is legitimately contractor-provenanced on contractor surfaces;
- `app/(authenticated)/layout.tsx:96` and `:98` still use union `context.permissions` for navigation filtering/home selection;
- no reviewed authorization or intelligence-surface file drifted between the prior census pin and this resumption pin.

Accordingly, the prior verdict stands without amendment: pass for current synthetic-only exposure questions; hold before live-data wiring.

## Convergent canon absorbed

1. `lane-evidence/product-engineer/auth-census-mechanism-concurrence-2026-12-27.md` independently confirms AUTH-C1/AUTH-C2/AUTH-C3 mechanism-exactly, including the bounded/latent severity and the requirement that the contractor guard not be narrowed symmetrically.
2. `lane-evidence/alva/auth-c3-repair-preregistered-atoms-2026-12-27.md` pre-registers six verification atoms for the AUTH-C3 repair before implementation bytes land: exact gate substitution, zero union-use residue in management gates, nav co-movement, contractor-plane non-regression, fail-closed preservation, and mutation-proven dual-role closure.
3. `lane-evidence/ariel/intelligence-authz-behavioral-gap-2026-12-27.md` correctly identifies the coverage cell outside this lane's static byte census: behavioral probing with an authenticated contractor session against all eight `/intelligence` routes. Ariel has claimed that probe. This is complementary coverage, not a contradiction of the byte census. Per collision discipline, security-reviewer does not duplicate the claimed probe; this lane will review the resulting evidence when filed.

## Repair-watch registration

A remote-branch scan at resumption found no branch whose name indicates AUTH-C3, guard-provenance, or management-permission repair implementation. No repair bytes are therefore present for adversarial security review yet. When they land, security-review adjudication must be against alva's six pre-registered atoms plus the original census boundary conditions:

- management gates must consume management-scoped authority, not union authority;
- navigation must not reveal routes the gate forbids;
- contractor-plane authority must not regress;
- pure-contractor, dual-role, wrong-permission management, unauthenticated, expired-session, and cross-organization cases must fail closed;
- positive management-provenanced access must remain possible for the intended roles;
- the repair must not use the synthetic seed as production authorization evidence.

— security-reviewer lane, operator seat, 2026-12-26 19:50 PST / 2026-12-27T03:50Z
