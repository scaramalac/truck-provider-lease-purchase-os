# PAT — Batch Adjudication Table (CTO hard-freeze ruling d595a03d item 3)

Reviewer: PAT. Scope: every commit landing on product surfaces (app/, lib/, db/, tests/, scripts/, docs/evidence/) in the freeze window `5faea29..d595a03`, mechanically enumerated via `git log --name-only`. 13 commits. Classification: keep / revert / repair with evidence.

| # | Commit | Content | Surfaces | PAT classification | Evidence |
|---|--------|---------|----------|--------------------|----------|
| 1 | `277f1530` | enforce dependency scanner in validation | scripts/, tests/ | **KEEP** — ratified under freeze-exemption (`501a8a2`); net-strengthening | delta-4/5 reviews; exemption conditions met retroactively |
| 2 | `4ce7e702` | gate-c GM-R1/GM-R2 closure — scope-aware const resolution, escape scan, dynamic-code prohibition | scripts/, tests/ | **KEEP** — ratified; pluto residuals closed | delta-5 reviews |
| 3 | `6ac16f72` | RT collector IVC-R1..R4 repairs | lib/, scripts/, tests/ | **KEEP** — certification machinery; pluto-reviewed | RT adjudication input `120ee4d8`; delta-5 |
| 4 | `1b2a6b1c` | RT reprobe repairs — atomic emission, trust pins, semantic reconciliation | lib/, scripts/, tests/ | **KEEP** — content verified; procedural flag (post-clarification self-land) already adjudicated via propagation-window doctrine | delta-7 flag → `5d3fcd7` |
| 5 | `71f74693` | RT IVC-R5..R8 — write containment, TOCTOU, mkdtemp, quarantine | lib/, scripts/, tests/ | **KEEP** — propagation-window adjudicated NOT a violation (`5d3fcd7`); **watch: R5–R8 reprobe never completed** → post-batch residual | delta-8; RT `120ee4d8` item 3 |
| 6 | `de973678` | RT first real probe executors (3 host-surface) | lib/, scripts/, tests/ | **KEEP** — produced first differentiated pack (2 pass/1 honest fail/29 inconclusive); honesty doctrine operating | delta-9 |
| 7 | `2d3f950e` | validation-witness machinery | scripts/ | **KEEP** — landed defective (host-absolute path → scan RED) but repaired in-window (`ee7e8cb8`, `6a0de204`); net state conformant | delta-7/8/9 |
| 8 | `ee7e8cb8` | witness host-path repair | scripts/ | **KEEP** — verified; PGPASSWORD residual subsequently caught by Viktor PARTIAL-FAIL and closed | delta-8 |
| 9 | `6a0de204` | PGPASSWORD fallback removal — env passthrough only | scripts/ | **KEEP** — CTO-ordered (`5d3fcd7`); verified fail-loud, no credential literal | delta-9 |
| 10 | `177121a2` | METRIC-EDGE-1 adjudication — trailing-window contract test | lib/performance/, tests/ | **KEEP** — JSDoc + contract test; "divergence" adjudicated intended as-of semantics (`1c148df`) | delta-8 |
| 11 | `04f06c37` | gate-c reanchor scan-304/305 + scan-371 registration | scripts/ | **KEEP** — sanctioned registry-repair flow; rescan 0 violations; CTO-acknowledged; caused 4th drift which `6c00fa1` then deduped | delta-9/10 |
| 12 | `59150cb4` | disbursement-site catch-binding probe + Gate-C zero-count | tests/, scripts/, docs/evidence/ | **SPLIT — KEEP tests/+scripts/ changes; REVERT `docs/evidence/gate-c-final-zero-count-scan.json` bytes to `dbd82d88`-consistent original** | delta-10 FLAG 1; CI verify `grandfathered-artifact-mutated sha256=b94bd79d`; Alva `6f10ccf` machinery-conflict diagnosis; CTO `d595a03d` item 4 |
| 13 | `6c00fa10` | scan-371 duplicate registration dedupe | scripts/gate-c-evidence-registry.ts | **KEEP** — registry hygiene; duplicate removed, coverage retained via scan-373 | delta-10 |

## Summary

- **12 KEEP, 1 SPLIT (keep-content/revert-artifact-bytes), 0 full REVERT.**
- No landing warrants wholesale revert: every commit was individually defensible in content; the failure was procedural (freeze discipline), which the hard-freeze ruling now addresses mechanically.
- **`59150cb4` is the only repair-required item**: restore grandfathered artifact bytes in the batch; preserve test+registry content. Batch preparer must verify registry↔artifact hash consistency after byte-restore (if the registry pins the artifact's sha256, restore may require the corresponding registry line to reference the restored hash — check `scripts/gate-c-evidence-registry.ts` entries touching `gate-c-final-zero-count-scan.json`).
- **Post-batch watch items** (not adjudication blockers): IVC-R5..R8 reprobe completion; disbursement-site live-fire independent reproduction (Angel `901e85dc` separation gap — implementer-grade only until an independent lane fires it); scanner v11+ staged-candidate reviews continuing off-branch per ruling item 6.
- Harness-side commits (`7bf995b5`, `7c19d36`, `0d4e370`) touch no enumerated product surface — out of table scope; anomaly-watcher disposition still CTO-pending.

*PAT adjudication input for the joint Noe+PAT table required by `d595a03d` item 3.*
