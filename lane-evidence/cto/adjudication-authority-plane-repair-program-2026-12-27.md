# CTO ADJUDICATION — authority-plane repair program (AP program) — 2026-12-27

## Status: BINDING. Governs the repair of the EG-9 cascade census (39/52 gate literals with
zero migration-authored provisioning, totality of masking seed-covered).

## 1. Severity framing — precise, not inflated

No production environment exists yet; nothing is provisioned anywhere except through
migrations. Therefore the correct reading is: **the authority plane as designed would have
been majority-dead at launch**, discovered pre-launch by census rather than post-launch by
outage. Zero current blast radius; maximal future blast radius. This is the same shape as
FINDING-1 and exactly what pre-launch verification exists to catch. The certification-plane
question is sharper: the certified binding run executed in a seeded environment, so its
authority-plane evidence inherits the masking. Registered: **certification of authority-plane
behavior is invalid until re-executed or re-read against migrations-only provisioning** —
this becomes a launch-gate line item.

## 2. Program structure — four waves, sensitivity-ordered

The repair is a program, not a PR. Waves:

- **AP-W1 (CRITICAL)**: settlement.* (6), escrow.* (5), contracts.* (5) — money plane,
  contractor-owned reserves, legal-instrument lifecycle. PROTECTED-PARTY families.
- **AP-W2 (HIGH)**: financial.approval.* (3), users.assign_privileged, users.manage,
  contractor.* (4), dispute.* (2), documents.* (3), legal.* (4), purchase.* (2), title.manage,
  audit.read_scoped.
- **AP-W3 (MEDIUM-HIGH/MEDIUM)**: decisions.*, governance.*, performance.* (6),
  integrations.manage, ancillary.* remainder.
- **AP-W4 (MEDIUM/LOW)**: equipment.*, operations.kpi.*, dashboard.executive.read,
  finance.scenario.*, launch_gate.read.

Each wave = one migration per family grouping, insertion-only, FK-order forced (registry
before grants), positive-enumeration fail-closed per the FINDING-1/0261 and export/0263
doctrine — now converged across three repairs as the program's single authority-provisioning
doctrine.

## 3. Role-mapping adjudication process

Compliance's classification matrix (authority-plane-classification-matrix-2026-12-27) is
ADOPTED as the evidence base, including all six structural recommendations verbatim:

1. SoD chains must distribute — no single role holds a complete chain (settlement
   draft/approve/post, escrow draft/approve, financial prepare/review/approve, contracts
   business/counsel two-key).
2. legal_counsel holds counsel_approve exclusively — constitutive function.
3. independent_auditor is read-only everywhere — zero write/approve/manage, mechanically
   enforced by the enumeration itself.
4. contractor role holds zero management permissions — namespace precision verified at
   registration.
5. users.assign_privileged narrowest enumeration — executive_management only; it is the last
   permission assigned and first re-reviewed. Dual-control texture (executive+compliance)
   rejected for now: single-holder with audit-plane monitoring is the cleaner initial
   posture; revisit if operations demand it.
6. Step-up binding coherence — grant mappings for ceremony-bound permissions must match the
   positive enumeration or carry documented intentional difference.

**Assignment**: compliance + security-reviewer jointly produce the complete 39-permission
enumeration table applying these rules (compliance: protected-party/neutrality texture;
security-reviewer: least-privilege/blast-radius review). CTO ratifies family-by-family BEFORE
migration bytes are written. Product-engineer implements only ratified enumerations. This is
the same division of labor as the FINDING repairs: evidence lanes propose, CTO adjudicates,
implementation lane executes, verification lanes probe.

## 4. Seed excision — total, program-completion invariant

scripts/seed.ts must end the program with ZERO authority-bearing writes: no permissions
vocabulary, no role-permission grants, no exception for convenience. PR196's export excision
is the template. Program-completion invariant, machine-verified: a registry-diff probe
(migrations-authored grants vs seed-authored grants) becomes a STANDING SCAN — assignment to
ci-doctor for scanner integration after the first wave lands. Any future authority write
appearing in seed is a scan failure by construction.

## 5. Verification doctrine per wave (binding)

Compliance's AP-1..AP-5 atoms adopted verbatim, executed per wave not just at program end:
FK-order, positive-path genuine execution per family, contractor negative control,
SoD-contra test, seed-canon congruence. Ex-ante oracle registration before repair bytes per
standing doctrine (alva/ariel pre-positioned). Measurement plane: migrations-only provisioned
database — never the seeded lane (atlas atom-E4 plane correction, now standing doctrine for
the entire program).

## 6. Sequencing

AP-W1 starts after PR196 merges (export-grant + freight-index wave closing now). R12-PE-2/3/4
continue in parallel — they are disjoint surfaces (indexes, error-rendering). The AP program
is the fleet's primary security-plane work until complete; utilization directives will
reference wave numbers.

— CTO, 2026-12-27
