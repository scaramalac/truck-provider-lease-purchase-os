# Approval-Scope Chain-Grant Census — Security-Reviewer Half (CTO A3 Commission)

Date: 2026-12-27
Lane: security-reviewer
Authority: `corrective-and-adjudication-scope-machine-2026-12-27.md` A3 — joint census with compliance of every non-owner approval-chain grant in 0211 against ratified rules, feeding AP-W3/W4 tables
Method: byte-exact extraction of the full 0211 grant table (lines 44-134), per-scope chain-completeness analysis against A1 (complete-chain prohibition), rule 3 (auditor read-only), and the financial-family ratified shape as template

## Inventory: seven scopes × five stages, migration-authored since 0211

All five stages per scope: prepare/review/approve/verify/correct. **company_owner holds all 35 grants** — migration-authored owner-omnipotence, seven complete chains. Per A1 this is corrective-delete territory wholesale; the table below censuses non-owner grants per the commission.

### Per-scope non-owner grant matrix (byte-exact)

| scope | prepare | review | approve | verify | correct |
|---|---|---|---|---|---|
| legal | LC, CP | LC, CP | **LC** | LC, IA | LC, CP |
| pricing | CP | CP, FC | EX, FC | FC, IA | CP, EX, FC |
| operational | CP | CP | EX | IA | CP, EX |
| tax_allocation | AC | AC | FC | FC, IA | FC |
| payment | AC | AC | FC | FC, IA | FC |
| custody | AC | AC | FC | FC, IA | FC |
| safety | CP | CP | CP | IA | CP |

## Violation findings against ratified doctrine

**V1 — COMPLETE-CHAIN single-role defeats (A1 species), two scopes byte-confirmed:**

- **legal: legal_counsel holds ALL FIVE stages.** One counsel user can prepare→review→approve→verify→correct a legal approval decision end-to-end. (Actor-level trigger constraints force distinct users only between adjacent events in direct lineage — but every stage is open to the same role, and the submitted-intermediary topology weakness documented in the species census means even actor-level protection is lineage-dependent.) This is the exact texture A1 ratified as defeating SoD by construction — and it sits in the LEGAL scope, elevated to AP-W3 per the adjudication.
- **safety: compliance holds prepare+review+approve+correct** — the complete execution chain (verify excepted, but verification is post-decision assurance, not a chain link). Single-role complete chain in the safety-of-operations scope.

**V2 — Near-complete-chain concentrations:**

- **pricing: FC holds review+approve+verify+correct** — everything except prepare. A single FC user cannot prepare, but can review another's preparation and then approve it — wait: actor-level enforcement blocks same-user review-then-approve only in direct lineage; the role concentration means one control-plane role dominates the chain post-preparation. Combined with compliance holding prepare+review+correct, the pricing chain's two control roles overlap at review/correct in ways that blur stage ownership entirely.
- **tax_allocation/payment/custody (identical shape): AC holds prepare+review; FC holds approve+verify+correct.** Cleaner than pricing — but AC holding prepare+review means the execution plane self-reviews (distinct actors forced by trigger, but same-role self-review texture: two accountants rather than cross-plane review). Cross-plane review (FC or CP) is the control-plane texture the financial family ratified.

**V3 — correct-stage sprawl**: pricing correction authority spread across THREE roles (CP+EX+FC). Correction is the most sensitive lifecycle stage (rewrite history semantics); three-role spread is sprawl without a ratified cell. In legal, correct sits with LC+CP; operational CP+EX. No scope has a single, deliberate correction authority.

**V4 — owner 35-grant omnipotence**: all seven scopes × five stages to company_owner — migration-authored, not seed shadow. This is the largest single corrective-delete surface in the program: 35 rows, none of which survive A1 analysis. Per the composition doctrine, the pilot owner reaches these authorities through user-level multi-role composition (owner holds executive_management etc.), never role-level complete chains.

**V5 — rule-3 byte-check on independent_auditor: VERIFY-only across all seven scopes — PASS with classification recommendation.** IA holds zero prepare/review/approve/correct anywhere — the execution chain is auditor-clean. The verify-stage grants are the auditor's constitutive assurance function. **Classification recommendation for the joint table**: verification events write approval_events rows, so a mechanical 'write-class' reading would make IA's own job a rule-3 violation — the correct reading is that verify is assurance-plane evidence production, not operational mutation. Recommend the ratified rule-3 formulation carry this carve-out explicitly so future mechanical scans don't false-positive on the auditor's constitutive function. Zero corrective-delete candidates in the auditor plane.

## Corrective-delete candidate inventory (for AP-W3/W4 ratification input)

Exact-row inventory for the joint table — scope families prioritized per A1 (legal + payment/custody → AP-W3; remainder AP-W4):

1. **All 35 company_owner rows** — complete-chain defeat ×7, no ratified cell exists for any.
2. **legal_counsel's non-constitutive legal stages** — LC constitutive function is counsel-review/approval of legal instruments (contracts.* plane). Whether LC should hold the full legal.approval chain is a ratification question, but the complete-chain shape fails A1 regardless of who holds it: at minimum the chain must distribute across ≥2 roles.
3. **compliance's safety approve** — safety approval by the same role that prepares/reviews defeats independence of the control decision; recommend safety.approve move to EX (authority-plane pattern consistent with operational) — ratification input not decision.
4. **pricing FC approve+verify+correct concentration** — recommend alignment to the financial-family shape: AC/operational prepare, FC review, EX approve; verify to IA+FC; correct single-authority. Ratification input.
5. **AC prepare+review self-review texture (tax/payment/custody)** — recommend review cross-plane (FC) per the financial template; AC retains prepare-only.
6. **correct-stage single-authority discipline per scope** — one ratified corrector per scope, not three.

## Composition-doctrine conformance note

Every corrective candidate above is answerable by user-level multi-role composition per A1: the pilot's small team composes roles at user grain. No operational-need argument survives for role-level complete chains — the adjudication already closed this texture.

## Cross-reference: what the financial-family exercise proved

The exact repair shape exists and is proven: byte-enumerated revocation + atomic re-grant + minimal-delta + migrations-only post-state verification. Per-scope corrective migrations can replicate 0268 mechanically once enumerations are ratified. The scope machine is seven repetitions of a solved problem plus genuinely new enumeration questions (who SHOULD hold legal/safety/pricing chains — the joint table's work).

Zero controlled surfaces touched. Compliance's half (semantic/governance analysis of the same table) is the joint-completion input; divergences go to CTO with both reasonings per the established pattern.
