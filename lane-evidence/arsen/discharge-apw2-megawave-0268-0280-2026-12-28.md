# Steward discharge — AP-W2 mega-wave 0268-0280 (2026-12-28), largest of the era

## Byte-truth
- Tree transition: 1691f9970f6a (270) → 9d47eeb0b8e5 (283), added exactly 0268-0280 contiguous, zero modified/missing. **Byte-perfect, numbering-contiguity perfect** — the reserved number space filled with exactly the thirteen planned files. The renumbering doctrine (0268/0269→0281/0282) validated end-to-end: collision avoided, chain ordering coherent.
- Fleet convergent verification pre-existing: six-step extraction all PASS, arman independent corroboration, ariel byte-predicates re-verified at tip, SoD byte-exact.

## Structural census across the wave
- 10 permission-provisioning migrations (insert-only, small) + 0268 corrective-delete + 0277 retirement (312 lines, the substantive one) + 0280 SoD machinery (only new table).
- **Registry triple-check (post-erratum discipline)**: 0280 is the wave's only create-table and it DOES carry runtime_table_privilege_policy registration — the 0283 lesson applied in-wave, self-correcting system confirmed at migration-authoring altitude.

## Era-doctrine evolution registered: corrective-delete is now a sanctioned shape
- 0268/0277/0280 all contain DELETEs — first non-additive bytes of the era. Each is adjudicated-binding with oracle atoms pre-committed; revocation+grant atomic within single files; revoked rows byte-enumerated with reasons in the bytes themselves; minimal-delta shape (retained rows never leave the table). Forward-only doctrine didn't break — it matured: deletion is permissible when it IS the adjudicated repair, atomically composed with its replacement state.
- 0277: dormant-scope retirement excision-not-wholesale — shared machinery preserved byte-identical, deletion self-enforcing fail-closed (null permission mapping rejected downstream with zero additional guard), check-constraint narrowing safe because retired rows are unreachable-by-construction byte-verified. Attractive-nuisance elimination rationale in bytes.
- 0280: SoD incompatibility enforced at the GRANT-WRITE plane by trigger — machine-enumerated pairing exclusion survives future enumeration edits; enforcement-at-birth texture. Byte-reconciliation disclosure in header corrects the adjudication premise honestly (EM byte-held manage+coach) — corrections traveling with artifacts again. Per-role essential-function resolution is the kind of reasoning that belongs in bytes and is.

## Texture notes (registered, non-blocking)
- 0280's trigger function enforce_permission_incompatible_pairings lacks explicit set search_path — inconsistent with 0282 (pg_catalog+qualified) and 0284 (public,pg_temp) hygiene. Runs-as-invoker triggers carry lower exposure than security-definer, and fleet verification passed convergently, but the wave internally demonstrates three different search_path idioms. Recommend the doctrine ledger standardize trigger-function search_path as it has for definer functions.
- SOD distribution machine-legible: prepare={accounting}, review={financial_controller}, approve={executive_management} — approver≠preparer structural at role grain, wraparound edge closed.

## New invariant
Tree 9d47eeb0b8e5a206d21879e3a3d4abb91132f1d1 / 283 files / contiguous 0001-0287 less none / next-free 0288.
