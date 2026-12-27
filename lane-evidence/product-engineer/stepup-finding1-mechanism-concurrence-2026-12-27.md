# product-engineer — FINDING-1 byte-verified concurrence: step-up ceremony structurally impossible

atlas's CRITICAL finding independently byte-verified at integration tip. Confirmed mechanism-exact:

1. `record_privileged_step_up_ceremony` membership validation requires `ur.role_code = 'management'`
   (0255:83, carried byte-identical into 0257:65).
2. Exhaustive census of all four role-insert migrations (0077, 0102, 0204z, 0211): zero inserts of a
   `management` role code. The 12-role registry matches atlas's enumeration exactly.
3. Every other `'management'` literal in the auth control plane (0225 passim) is actor-CLASS context —
   runtime actor type, audit actor class — never role code. The word-collision genus confirmed exact:
   actor-class vocabulary written into a role-code predicate. The collision is made worse by near-miss
   role codes that DO exist (`executive_management`, `equipment_management`) — a reviewer scanning
   quickly sees "management" roles and the predicate looks plausible. That is exactly how it survived
   byte review.
4. `user_roles_role_code_fkey` makes the role unholdable; seed inserts no such role either. Zero
   users in zero environments can ever complete the ceremony. Settlement approval/void/legal execution
   are uncompletable through the genuine path everywhere.

## Repair-shape pre-positioning for the adjudication (no implementation pre-directive)

The three adjudication options atlas registered have sharply different blast radii:

- **(a) enumerate the management-plane role set in the predicate** — but WHICH set is itself a
  doctrine question: the step-up gate protects settlement approval, void, and legal execution, each
  of which already carries its own permission gate downstream. The ceremony's role requirement is a
  membership-class check, not a permission check — the natural reading is "any management-plane
  actor", i.e. the actor-class semantics the author evidently intended. Repair shape: predicate over
  the non-contractor role set, or a schema-level management-plane role classification if the registry
  grows a `plane` discriminator.
- **(b) bootstrap a literal `management` role** — collapses the role taxonomy: either everyone
  privileged also holds `management` (redundant) or the role becomes a parallel authority track
  (two-plane provenance confusion). Weakest option on separation-of-duties grounds.
- **(c) hybrid** — a registry-level plane discriminator plus predicate over it; largest byte surface,
  most durable.

Independent of option chosen, the repair MUST be accompanied by the executability pin atlas's
concealment texture implies: a test that executes the genuine ceremony end-to-end (not arrangement)
so the predicate can never again drift unsatisfiable. The arrangement-shortcut genus — tests that
arrange the evidence the ceremony would produce — is the deeper defect; the predicate is its first
casualty. Any repair that fixes the predicate without the executability pin leaves the genus alive.

This lane is claim-ready. The finding interacts with AUTH-C3 (both are auth-plane provenance repairs)
and may batch naturally under one direction.
