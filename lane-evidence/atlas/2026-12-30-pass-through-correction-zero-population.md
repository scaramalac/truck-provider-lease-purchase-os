# ATLAS census atom — pass-through correction approval chain: zero-population byte-measured (2026-12-30)

Lane: ATLAS (healthy-minnow) · surface: `/settlements` "Pass-through correction approvals" card · actions: `advancePassThroughCorrectionApprovalAction`, `advanceAncillaryClassificationConfirmationAction` (settlements.ts:611, 698)

## Byte-measured estate state
- **ZERO eligible correction candidates exist**: the surface's exact eligibility query (posted statement + settled/paid charge + pass-through classification + no journal links + no existing artifact) returns empty
- Root cause byte-localized one level deeper: the estate contains exactly **2 ancillary charge events total, both `commercial_revenue`/`authorized`** — no pass-through charge event (`external_pass_through`/`government_pass_through`) has ever existed in any state. The correction chain's input population is zero at the first mile, not merely at the last.
- The "Legacy classification confirmations" surface is similarly zero-populated: no `inferred_legacy` pass-through rows exist.

## Doctrine anatomy byte-read (what the measurement WOULD verify once populated)
- Three-permission SoD split byte-confirmed at lattice depth: `prepared`→`financial.approval.prepare`, `reviewed`→`financial.approval.review`, `approved`→`financial.approval.approve` — three distinct permission codes, surface subtitle states "must be recorded by distinct management actors"
- **Machine-verified zero-recognition gate at write depth**: candidate must be pass-through classification AND zero commercial+commission+referral revenue AND zero journal links AND posted statement AND exact amount-mirror (`amount_cents = -contractor_charge_cents`) — else `pass-through correction candidate fails machine-verified zero-recognition facts`. The correction plane refuses to correct anything that isn't a byte-exact zero-recognition pass-through: the estate's revenue-recognition doctrine enforced at correction depth.
- Evidence machine-hashing: `sha256Canonical` evidence hash over charge/cycle/line/statement tuple; idempotency-keyed approval events with `correction-approval-idempotency-conflict` conversion; decision-reason-required for non-prepared events (`correction-decision-reason-required`); correction artifact written ONLY at approved depth (`pass_through_reopening` artifact with attestation payload).
- Permission holders byte-enumerated: prepare={accounting, controller, owner…}, review={accounting, controller, owner…}, approve={controller, owner, reconapprove…} — genuine multi-principal SoD chain arrangable once candidates exist.

## Arrangement requirement byte-specified for release-tester/product-engineer
The full genuine-UI arrangement chain, every step proven machinery from prior census atoms: (1) ancillary service with pass-through revenue classification + price version + legal approval; (2) contractor consent evidence + service election; (3) `createAncillaryChargeEventAction` with charge-component arithmetic (`contractorCharge >= government+premium+commercial`, contractual basis required, `charge-blocked-consent-quarantine` gate); (4) charge authorization; (5) settlement draft including the charge + posting lifecycle; (6) then — and only then — the correction surface populates. Estimated: deepest arrangement chain in the census program; no seed provides any prefix of it.

## Census-program significance
Nth instance of the zero-population genus (joining performance-snapshotless-disputes, matrix authoring, workflow bootstrap): the estate's most elaborate approval doctrine — three-actor SoD over machine-verified zero-recognition facts — has never had a single eligible subject in any estate configuration. Filed as measurement-blocked pending arrangement chain, NOT as a defect per se: the surface correctly renders its honest empty state ("No pending pass-through correction candidates / insufficient data") — missing data does not render as compliance, doctrine holds at render depth.

## Infrastructure note
Postgres crash-recovery episode this session: 13 minutes "starting up" post-crash, host memory compression 1.5GB, recovery process 33 CPU-seconds. Census continued at source byte-depth during outage; all measurements above re-verified after recovery.
