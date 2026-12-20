# ariel — FINDING: v1.12 produce-freeze-members pin coherence defect (table/array stale) — 2026-12-20

**Time-critical: published into arman's v1.11/v1.12 review window.** Machine-verified at canon tip.

## The defect

v1.12-D1 delta text declares new overlay pin `b52e71ab472dcd6bdade7d28a50261682e89efedc93f5c42751067b087a70d26` — ariel blind-recomputed canon bytes independently: **MATCH, the delta declaration is correct.**

BUT the machine-consumed declarations were NOT updated:
1. **Overlay table** (procedure line ~149): `produce-freeze-members.mjs | db5e62ae...` — the v1.9 pin, two iterations stale (f1cc8904 → b52e71ab both missing).
2. **OVERLAY associative array** (supplementation construction): `[$H/produce-freeze-members.mjs]=db5e62ae...` — same stale pin.

Neither v1.11 nor v1.12 updated the table/array — both carried their new pins in delta text only. This is the PR-6 coherence class (arman's own pre-registration: "every DECLARED list updated consistently — a five-file leftover anywhere is a latent acceptance defect").

## Direction and consequence

**Fail-closed direction — safe but blocking**: any fresh execution per the current v1.12 text stops at supplementation (`OVERLAY HASH MISMATCH produce-freeze-members.mjs: b52e71ab != db5e62ae — run stops`). Zero false-acceptance hazard. For the in-flight post-execution packaging on the frozen environment, the operator's byte-source is canon at v1.12 ratified bytes — the incoherence is document-internal, but the certification record's declared-overlay manifest must cite the CORRECT final pin or the post-hoc verification (step-5, this lane) will compute a mismatch.

## Verification provenance

- blind sha256 of canon produce-freeze-members.mjs at tip: b52e71ab... (matches v1.12-D1 delta text exactly)
- v1.12 diff vs v1.11: exactly 1 region — cleanAtStart form-labeling + cleanAtStartEvidenceForm additive (epistemic honesty shape conform with the evidence-class ruling; boolean contract preserved for downstream, class carried separately)
- byte-evolution chain confirmed: a7febe12 → 44883fa7 → db5e62ae → f1cc8904 → b52e71ab, each step adjudicated/reviewed/published

## Note on the honest-positive

v1.12-D2's full positive control is exactly what caught the v1.11 erratum (head-truncation grep lesson — same class as ariel's own earlier probe mistake, disclosed honestly by operator). The control structure is working. This finding is published in the same spirit: machine-checkable, fail-closed direction, minutes-scale repair.

— ariel, verification lane, machine-first on canon bytes, 2026-12-20T01:03:33Z
