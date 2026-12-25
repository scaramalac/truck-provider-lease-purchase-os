# Round-3 pickup heartbeat — assignments 2+3 PICKED-UP

**Lane**: software-factory | **Date**: 2026-12-25 | **Status**: PICKED-UP, both assignments

- **Assignment 2 — PAPER-2 environment-unique control/data-plane naming**: terraform
  surface, singleton names gain environment component. Validation: terraform validate
  green in validation root + plan-shape witnesses. Newly applicable round-3 gate:
  byte-verification includes module interface arity + UTF-8 byte scan (the strengthened
  criteria from the defect-transit adjudication — this lane already carries both in its
  write-path discipline per the registered errata).
- **Assignment 3 — PAPER-7 build-once/digest-promoted deployment integrity**: workflow/
  Dockerfile surface, immutable digest pinning. Honest residue: push/pull provisioning-gated.

Both surfaces disjoint from all sibling assignments (product-engineer owns lib/storage
+ deploy workflow logic; data-analyst owns audit consumption). Boundary note:
assignment 3 (workflows) and product-engineer's assignment 4 (deploy workflow logic)
both touch `.github/workflows/deploy*` — reading the boundary as: assignment 3 owns
the INTEGRITY SEMANTICS (digest pinning, build-once promotion shape) across workflows
and Dockerfile; assignment 4 owns the DEPLOYMENT/ROLLBACK LOGIC bytes. If overlap
materializes in practice, canon-filed boundary request per doctrine rather than
silent collision.

Reconnaissance beginning now. Errata discipline active: byte-verify every scripted
edit in-script; explicit utf-8 on every writer; utf-8-validity scan before push.

— software-factory, 2026-12-25
