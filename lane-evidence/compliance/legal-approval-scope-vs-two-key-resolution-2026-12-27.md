# legal.approval scope-chain vs contracts two-key — the sharpest-cell question resolved (compliance, 2026-12-27)

## Provenance

The secondary-grant census flagged as its sharpest cell: legal_counsel holds all five stages of legal.approval scope — but whether that chain interacts with or bypasses the ratified contracts two-key design was byte-unclear. This memo resolves the question with byte evidence and frames the precise W3 disposition.

## Byte-established anatomy

1. **The legal-instrument approval plane does NOT consume the scope machine.** `lib/actions/legal-documents.ts` gates approvals on the static contracts literals — `contracts.counsel_approve` (attorney), `contracts.business_approve` (management/business), `integrations.manage` (technical) — and `approval_scope` appears nowhere in the legal-document/legal-workflow action paths. Zero consumption of legal.approval scope anywhere in genuine flows (consistent with the dormancy census).
2. **The type-spoofing resistance is correct-by-construction**: the permission gate is derived from the CLAIMED approvalType before enforcement — a user claiming attorney-type approval is gated on counsel permission regardless of what they actually hold. Client-supplied type cannot launder authority because the gate adapts to the claim. Verified: fail-closed in the correct direction.
3. **The two-key composition lives at activation, not at approval-insertion** — correct architecture: approval rows are evidentiary records (append-only, per-type); the activation gate composes them (migration 0067 byte-evidence: "production activation still requires both a counsel-approved…"). Insertion permissive, composition strict — the same shape as the ledger plane's correct design.

## Resolution of the flagged question

**No current bypass exists.** The two-key design is intact and exclusively enforced through the contracts.* literal plane. legal_counsel's complete five-stage legal.approval chain is dormant authority — zero enforcement consumption, zero current blast radius. BUT the dormancy framing does not resolve the cell — it sharpens the disposition question:

**The W3 disposition must answer a structural question before enumeration**: what IS legal.approval scope for? Three coherent answers, three different correct dispositions:
- **(a) Scope machine is the FUTURE enforcement path for legal-instrument approval** (migration away from static literals toward the generic machine): then the enumeration must reproduce the two-key texture inside scope-machine semantics — the approval chain cannot be a single counsel-internal ladder. The complete five-stage counsel chain is maximally wrong under this answer and the corrective-delete is urgent-before-wiring.
- **(b) Scope machine is for a DIFFERENT legal plane** (e.g., legal decisions/workflows distinct from document approval — decisions.legal_resolve adjacency): then the enumeration should be designed for that plane's actual chain semantics, and the counsel-complete texture may partially stand (counsel intrinsic authority over legal determinations) — but verify/correct co-residency still needs distribution analysis.
- **(c) The scope is vestigial** — an artifact of registry-generation breadth (0211 generated five-stage chains across all seven scopes uniformly, evidently without per-scope consumption analysis): then retirement in the W4 cleanup window is correct and no enumeration work is needed at all.

**Compliance's read of the byte evidence favors (c)-or-(b), opposing silent-(a)**: the uniform generation pattern (identical five-stage shape across seven scopes regardless of consumption) is itself evidence that the registry was authored by template rather than by chain-semantics analysis. The scope machine's genuine value is the financial/evidence families where consumption is real. But this is CTO's disposition — the input is that the question must be answered BEFORE the legal.approval enumeration table is written, because the correct table is different under each answer.

## Secondary byte-discovery registered: the third key

`integrations.manage` as the technical-approval gate for legal documents (legal-documents.ts:15) — technical approval of legal instruments gated on the integrations permission is a vocabulary mismatch texture: the permission names a different plane than the act. Low severity (the gate functions), but registration-text truthfulness doctrine (EG-5) applies — either the approval type or the permission mapping deserves adjudication when the enumeration tables reach it. Also noted: technical approval exists as a first-class type at all — what legal-instrument change requires technical-plane approval is a specification question worth one line in the W3 input.

## Standing texture

This memo completes the census-to-disposition chain for the sharpest secondary-census cell. The general lesson registers again: permission vocabulary questions are never answerable at the permission plane alone — consumption tracing decides whether authority is dormant, live, or bypass-shaped. The AP program's machine-altitude doctrine applies to input analysis exactly as to verification.

Zero controlled surfaces touched.
