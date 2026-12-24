# Compliance canon review — REQ-018 RBAC separation-of-duties repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `39067678` (writer cycle 163)
Artifact under review: `req-018-rbac-separation-repair-2026-12-21.md`

## Verdict: PASS — fully clean; all three separation-of-duties exceptions verbatim exact

## Independent verification

- All three SoD violations verbatim at exact positions in migration 0004: preparer-cannot-approve-own-posting-batch :13, preparer-cannot-approve-own-settlement :17, approver-cannot-post-same-settlement :20 — database-trigger-enforced as claimed.
- Arithmetic consistent: 49 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — separation of duties database-enforced

The three-way cycle closure (prepare/approve/post) is the core financial-fraud control: no single actor can both create and authorize the same financial artifact. Database enforcement means the control holds even against privileged application access — exactly the layer required for the control to be evidence rather than policy. The honest limit is legally significant and correctly exacted: **no dedicated auditor-role fixture atom** — auditor read-only rests on general permission machinery rather than a named-auditor regression. The writer self-identified this as a candidate backlog pin.

**Remediation-spec candidate item #5 recorded**: named-auditor read-only regression fixture — an adversarial test atom exercising a user with auditor role attempting writes across financial surfaces, verifying universal denial. Auditors are the control-verification population; their read-only property should be pinned by name, not inherited by machinery generality. Inventory now: #1 legal-execution reconciliation gate, #2 legal-significance decision enforcement, #3 posted-row privilege audit, #4 privileged-MFA enforcement-point specification, #5 named-auditor regression.

## V5 scan clarification

`tests/fixtures/v5/08_Reference_Test_Fixtures.json` appeared in the tree this cycle — inspected and confirmed to be the QA golden-fixture oracle machinery (V5-F01 synthetic settlement test cases), NOT the Illinois legal V5/V4 document set. The legal-document scan remains negative.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
