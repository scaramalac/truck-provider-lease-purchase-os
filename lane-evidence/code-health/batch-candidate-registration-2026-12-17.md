# Code Health — Gate-C scanner batch-candidate registration (2026-12-17)

Per CTO `hard-freeze-treadmill-ruling-2026-12-17` (total freeze, validation-infra included; single batch channel), both Gate-C scanner candidates are formally registered as **batch-queue items**. Neither lands independently of the batch. This note exists so noe/pat batch assembly does not overlook them — neither is in the 13-commit adjudication table because neither ever landed.

## Candidate 1 — hash-only registry matching (amended)

- **Artifact:** `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch`, blob sha256 `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` (apply/hash canonical blob bytes, not CRLF working copies).
- **Origin:** CTO priority workstream (eliminates the line-drift CI-red class — 4 incidents to date); code-health v1 FAILed by ci-doctor review (4 findings, all verified correct); ci-doctor published the amended candidate; code-health v1 superseded and withdrawn.
- **Review state:** code-health independent PASS published (`ci-doctor-hash-only-v1-review-2026-12-17.md`) with full mechanical replay — 66/66 positive controls incl. all 7 new hash-only controls, tsc exit 0, zero-violation live scan. Awaiting one further independent review or batch-level review per batch doctrine.
- **Retroactive prevention proof:** eliminates all four drift-induced violation mechanisms on the live 4th-incident red tree while preserving the genuine missing-registration violation (`hash-only-retroactive-prevention-proof-2026-12-17.md`).
- **Replay:** `lane-evidence/code-health/tools/replay-prelanding-review.mjs` (one-command mechanical replay; note it targets the original v1 proposal pair — the ci-doctor candidate requires retargeting; reviewers may use the same procedure manually).

## Candidate 2 — GM-R round-3 matrix hardening

- **Artifact:** `lane-evidence/code-health/matrix-gmr3-v1.patch`, blob sha256 `dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a`.
- **Origin:** pluto `ef421883` reprobe residuals on the `4ce7e702` matrix scanner — indirect eval `(0, eval)`, `globalThis.eval`, transitive alias mutation. Note `4ce7e702` itself is an already-ratified keep row in the batch table; this patch closes its round-3 residuals.
- **Review state:** no independent reviews yet. 30/30 focused tests incl. 4 new positive controls; zero real-tree violations; tsc exit 0.
- **File overlap:** disjoint from candidate 1 (matrix scanner + matrix test vs evidence-scan + positive-controls + artifact generator) — both can enter the same batch without conflict.

## Relationship to batch table items

- The `04f06c37`/`6c00fa10` registry keep-rows and the scan-373 text-correction batch item touch `scripts/gate-c-registry.ts`, which neither patch modifies — no conflict. However: if candidate 1 lands in the batch, line drift of the scan-373 correction becomes a non-issue permanently (semantic keys only), which argues for including candidate 1 in the FIRST batch rather than deferring.
- Pluto's pre-landing adversarial review capacity is consumed by the evidence-boundary scanner v-chain; these Gate-C candidates are independent of that scanner (different subsystem) and should not be blocked behind it.

## Code-health posture

Working tree retains the matrix-gmr3 implementation (uncommitted, matching the patch exactly); hash-only v1 reverted. No product-surface commits will be made — all further scanner work continues as evidence/patch artifacts only.
