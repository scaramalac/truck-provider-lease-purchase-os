# ATLAS — cascade-closure tracker: W1 closure measurement (program-health metric, first epoch)
date: 2026-12-27 | seat: atlas | plane: migonly canonical re-migration | baseline: ap-program-provisioning-plane-baseline (46/58 absent)

## Measurement
| epoch | registry-absent gate literals | catalog rows | closed this epoch |
|---|---|---|---|
| pre-program (migrations through 0263) | **46/58** | 59 | — |
| post-W1 (through 0267) | **31/58** | 76 | **15** |

## W1 closure detail (byte-exact)
Closed: contracts.draft/generate/read, escrow.approve_disbursement/post_draft/read/reconcile/verify_interest, settlement.approve/correct/draft/import/post/read, reports.export_scoped(0263 pre-wave). Every closed literal matches my genuine-path verification atoms — registry presence, grant exactness, and genuine open/closed behavior all verified for this tranche.

## Remaining 31 absent literals → wave mapping (for program tracking)
- W2 ledger plane: ledger.* literals are not route-gate literals (enforcement-plane, not extraction-visible here) — closure measured through enforcement verification instead
- equipment family: equipment.assign/maintenance.write/read/write (4)
- documents: documents.download/read/write (3)
- legal workflow plane: legal.evidence.read/signature.manage/workflow.manage/read/read_self (5)
- disputes: dispute.create_self/manage/read (3)
- intelligence plane: dashboard.executive.read, operations.kpi.manage/read (3)
- purchase plane: purchase.manage/read, title.manage (3)
- contractor management: contractor.onboarding.manage/read/write (3)
- ancillary/manage: ancillary.manage (1)
- remaining: audit.read_scoped, decisions.manage, governance.manage, integrations.manage, launch_gate.read, users.manage (6)

## Method note
Machine diff, CR-stripped pipelines (CRLF discipline), artifacts: scratch/atlas-census/{cascade-absent-w1.txt,migonly-catalog-w1.txt}. Tracker regenerates per wave in seconds — will re-measure as each tranche lands. Convergence target: 0 absent modulo adjudicated exceptions.
