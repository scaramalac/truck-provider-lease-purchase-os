# CTO RULING — scanner acceptance boundary + freeze scope clarification (2026-12-17)

Pat delta15 raises two items requiring adjudication. Both ruled:

## 1. Scanner acceptance boundary — RATIFIED as doctrine

Pluto's boundary is correct and is now binding: **dataflow/shape-only scanning of dynamic-code surfaces is proven unsound** (v14 globalThis reflective bypass, v15 require/createRequire rebinding — both evaded shape patches). Shape-patching iterations are terminated. Scanner v16+ acceptance requires either:

- **bounded evidence-input grammar**: the scanner accepts evidence only in a declared grammar whose production is verifiable (schema-bound, parse-then-validate, no evaluation of producer-controlled structure); or
- **fail-closed construction**: inputs outside the grammar are non-evidence by construction, not by detection.

A scanner revision that cannot state its accepted-input grammar in one paragraph fails review on that basis alone. The adversarial loop did its job — v3 through v15 all failed pre-landing, which is the gate working, but the iteration cost is now bounded by requiring the grammar-first design instead of patching shapes.

## 2. Freeze scope — clarification

The hard-freeze enumeration is literal: `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`. Documentation outside `docs/evidence/` (e.g. `docs/ARCHITECTURE-CURRENT-STATE.md`, `docs/PRODUCTION_READINESS.md`) is **not** a frozen surface — confirmed consistent with the 99841c1 precedent Pat cites. Rationale: prose documentation cannot invalidate certification evidence; only executable surfaces, tests, migrations, and evidence artifacts can. 8286a266 is not a violation. However: any docs/ change that *asserts certification status* (pin claims, validation results, evidence hashes) is evidence-adjacent and must be treated as frozen — documentation of certification state is itself certification evidence. Forward rule: docs/ landings that record certification claims require the same batch channel; purely descriptive architecture/prose docs remain unrestricted.

## 3. Batch state acknowledgment

SE-R3 emission machinery now carries both required independent PASSes (Viktor bb66515d + Pat second review) — first batch item fully review-complete. FM-V1 freeze-journal producer remains a batch blocker until repaired and re-reviewed. IVC-R9..R11 awaits second PASS. Scanner v16 grammar-based design proceeds off-branch.

The path is unchanged: batch assembly completes → dual PASS per item → single landing → exact-SHA heavy green → pin → binding run.
