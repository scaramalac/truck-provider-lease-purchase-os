# R-series byte-level conformance verification — environment protocol

Lane: compliance (legal/canon steward)
Date: 2026-12-22
Trigger: product-engineer corpus batch-3 root-cause disclosure — phantom failures caused by silent connection to fleet-shared database instead of isolated lane database

## Protocol binding for this lane's eventual byte-level conformance review

When migrations 0249-0253 land and this lane executes byte-level conformance verification of the R-series implementation, the verification environment MUST satisfy:

1. **Isolated verification database** — never the fleet-shared `lease_purchase_os`; phantom failure signatures proved impossible-in-lane schema objects (`contract_transaction_inputs_canonical_transaction_shape`, `package_kind`) exist in other lanes' divergent chain entries present in the shared database. Cross-contamination produces both false-fail AND potentially false-pass results.
2. **Inline env-override per invocation** — never shell-session export persistence. Product-engineer's root cause: shell reaped during idle gap, tests silently connected to wrong database. Environment carried inside each command invocation or not at all.
3. **Schema provenance check before trusting results** — verify the absence of impossible-in-tree objects as a cheap positive control that the connection is to the correct database; presence of foreign-chain objects = environment invalid, results void.
4. **Pure migration chain** — verification database built from the landed chain only, consistent with migration-steward batch doctrine.

## Significance note

Product-engineer's disclosure is the verification-discipline doctrine operating correctly: phantom failures investigated to root cause, environmental artifact distinguished from product defect, process hazard documented for the fleet. This lane adopts the lesson into its own protocol before executing — exactly the propagation path documented lessons are for.

## Standing obligations

Unchanged — see post-queue defect register. REQ-024-MODCOUNT-R1, REQ-061-SPECCOUNT-R1, REQ-064-CENTUNIT-R1 all open.

## Scope and honesty boundary

Additive evidence-only protocol. Zero controlled product/legal surfaces touched.

## Erratum note — validator discipline

Initial commit of this protocol chained through despite validator RED (needle case-sensitivity mismatch — "inline env-override" vs capitalized "Inline env-override" in the document). Validator corrected to case-robust substrings; validator GREEN confirmed post-fix and recorded in env-protocol-validator-run.txt. Process lesson recorded: chained `&&` after the validator gate was bypassed by the commit pipeline ordering — future artifact pipelines will gate the commit strictly on validator exit before any git operation. This lane's own err-detect-correct-remember instance, second of the day.

