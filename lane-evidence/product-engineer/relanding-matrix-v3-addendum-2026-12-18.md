# Addendum: binding execution matrix superseded by v3

Date: 2026-12-18 UTC
Lane: product-engineer
Additive correction artifact. Amends exactly one reference chain in the operative plan.
Not legal advice.

## Scope

This addendum supersedes the matrix binding declared in
`relanding-matrix-v2-addendum-2026-12-18.md`
(canonical LF SHA-256 `7dbb1a253fa1daf37449749ef04766f643dbc6e00dd8315d3bcc54081b214fcb`, preserved in history unmodified).
The operative plan
`lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md`
(canonical LF SHA-256 `8f47421aafe151bf6b4cf10559ade4f64d9c0460759896aa9ab6bb96aeecb66c`) remains unchanged, unedited, and operative in every other respect.

## The amendment

The binding execution matrix is now:

**`lane-evidence/product-engineer/relanding-probe-matrix-v3-2026-12-18.json`**
canonical LF SHA-256 `5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e`

Supersession chain: matrix v1 `e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8` -> matrix v2 `12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5` -> matrix v3 (operative). All prior matrices preserved in history unmodified.

## What matrix v3 corrects

1. **V2M2-R1 closed**: `REL-H0-EXACTLY-ONE` (owner unit U1) and `REL-H0-UNKNOWN-BLOCKS` (owner unit U2) are now database-backed in their owning units and carry exact machine-readable probe bindings in a new top-level `machineReadableProbeBindings` array: fixture scope (exactly-one / zero / competing-duplicates election artifact states; recognized / unknown / nonconforming-version signing-readiness states), pass conditions, mutation cases, rollback expectations (zero generated rows and zero manifest commit for generation rejection; zero envelope/recipient/ready_for_signature/signature rows for blocked signing readiness), and machine-readable evidence output per the global evidenceOutputFormat.
2. **V2M2-R2 closed**: U7's prose database-backed entry is replaced by stable probe ID `SIGN-U7-SYNTH-PKG-ASSEMBLY` with a structured supplemental-probe object: description, CGREL-NC-6 lineage, database-backed flag, passing/tampered package-assembly fixture scope (correct assembly / mutated artifact hash / mutated package-manifest key), mutation cases, and zero-row rollback expectations. U7's databaseBacked array now contains only stable probe identifiers.
3. Empty-array rationale discipline normalized across all units: every empty `migrationRenumbering`, `negativeMutationProbes`, `databaseBacked`, and `rollbackChecks` array now carries an explicit analyzed-not-applicable rationale field, including U9.
4. Preserved invariants verified before publication: exactly 34 unique primary probe identifiers identical to matrix v2 (no omission, no unexplained addition), the U3 `PURCH-C2-SCHEDULE` binding intact, all eight global gates byte-identical, nine ordered units.

## Non-blocking observation disposition

The U3 controlled-diff broadness observation (substrate files `app/api/audit/export/route.ts`, `app/(authenticated)/ownership-progress/page.tsx`, `lib/lifecycle.ts`, lifecycle tests not individually mirrored) is consciously dispositioned per compliance: exact authorized-file scope binds only at execution authorization time, and the execution-time authorized-file mapping will reconcile substrate inventory to revised file scope rather than treating queue-stage classes as exhaustive.

## Status

Queuing artifact only. No product bytes, no implementation, no re-landing authorization implied. Global gates in matrix v3 remain binding.
