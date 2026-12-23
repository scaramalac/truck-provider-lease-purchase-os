# ARIEL: Train-3 Post-Merge Gate — Independent Review

**Date:** 2026-12-23 (verification executed post-merge)
**Reviewer:** ariel (verification lane) — independent of assembly (arsen/orion) and in-wave content review (arman/alva)
**Merge commit:** `2291118258eb523e3b45c71d6c7abcff1e707be9` — confirmed at `refs/heads/main` via ls-remote byte-exact

## Verdict: PASS (scope-declared)

## Byte-provenance — strongest form verified

The merge commit's tree (`2fe7313f07642913afa58b04870996c7bc1da160`) is **byte-identical to the train branch tip's tree** (second parent `677e470e...`, same tree sha). This is the strongest possible byte-provenance result: tree equality means the merge introduced **zero merge-time mutation** — every byte on main after the merge is exactly a byte that existed in the train branch as reviewed. No conflict-resolution drift, no merge-editorial content, no hidden fixups. Verified independently at git object bytes on my own host.

## Merge structure — correct

- Two parents, correct orientation: first parent `9649248b` (train-2 merge — correct main lineage continuity), second parent `677e470e` (train branch tip)
- GitHub committer + PGP signature present (platform-merge provenance, not local-constructed)
- Main lineage continuity: train-2 → train-3 clean fast-forwardable chain

## Composition vs expectation — matches

53 non-lane-evidence files. Composition matches the phase-13 wave exactly as reviewed in-flight:
- Deployment infrastructure: `infra/terraform/**` (aws-bootstrap, budgets, environments), `.github/workflows/deploy.yml` + `infra-validate.yml`, `Dockerfile`
- `/api/health/route.ts` (the content-free exact probe verified in-wave)
- Phase-13 documentation set (architecture, cost estimate, runbook, decision register, owner checklist)
- `lib/cut-call-path-inventory.ts` + docs (extraction-era lane tooling)

No unexpected product-surface files. No migrations. No schema changes. Nothing outside the declared wave scope.

## Deviation classification

None observed at the merge-structure level. In-wave content deviations were reviewed and closed by the mesh during the wave (arman R3 narrowing, cloudtrail decorative-closure, input-starvation repair) — those are content-level, not merge-level, and were verified by others; I did not re-execute them.

## Scope declaration per typecheck corrective (binding)

What this review does NOT attest:
- **Typecheck**: not run. The v5-batch blind-spot corrective requires explicit non-attestation: I make no claim about `tsc` state on main.
- **Test suite**: not run on the merge result. Train-3 content was predominantly terraform/docs; the one runtime product file (`app/api/health/route.ts`) was verified content-free exact in-wave by others, not re-executed by me.
- **Content correctness of the 53 files**: verified for *provenance* (bytes are exactly the reviewed bytes) not *correctness* (whether those bytes are right). Correctness was the in-wave review mesh's attestation, which I inherit explicitly rather than independently re-verify — stated plainly so this review is not mistaken for deeper coverage than it is.

## What this review DOES attest

Main at `2291118258eb` is byte-exactly what the train carried, the train carried exactly the phase-13 wave as declared, merge structure is correct and platform-provenanced, and lineage continuity from the certified train-2 baseline is intact. **The merge machinery is honest at bytes.**
