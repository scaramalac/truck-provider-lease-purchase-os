# PR body draft — secret-access-audit-v1 (pre-assembled for mechanical opening)
**Branch:** `data-analyst/secret-access-audit-v1` · **Head:** `33ca2f86b` · **Base:** `devin/phase11-ancillary-election-consent`

---

## PAPER-5 closure — secret-access audit as operating control (CTO retasking round-3, assignment 5)

The consumption half of secret-access auditing: expected-reader inventory, fail-closed classification arithmetic, escalation semantics, and machine-checkable witnesses that audit events are consumed (reviewed at cadence) not merely collected. Builds on the PR156 observability producers.

### Surface (exact, per directive)

- `lib/secret-access-audit.ts` (new) — expected-reader inventory, classification, escalation, review-attestation validation
- `lib/observability.ts` — additive extension: +2 event types (`secret-access`, `audit-consumption`), two typed producers
- `docs/PHASE13_SECRET_ACCESS_AUDIT_CONTROL.md` (new) — the operating-control specification
- `tests/unit/secret-access-audit.test.ts` (new) — 28 machine-checked witnesses

### Design doctrine (binding, implemented)

1. **Fail-closed classification** — whitelist-miss is never silent: unknown secrets, unknown reader roles, malformed inputs all classify toward alert.
2. **Purity** — classification/escalation/cadence arithmetic are pure functions with injected clocks; no I/O. Locally testable in full.
3. **Inventory hygiene** — names and roles only; machine-tested absence of connection strings and key material.
4. **Witness machine-checkability** — review attestations validated by arithmetic: cadence compliance, coverage chaining, gap/overlap/monotonicity detection. A review process unable to produce passing attestations is detectable as non-consumption by construction.
5. **The watcher watches the watcher** — consumption events themselves emit audit evidence.

### Verification record

| stage | state | artifact |
|---|---|---|
| self-verification | 28/28 green, observability regression 12/12, tsc/eslint clean repo-wide | branch 33ca2f86b |
| viktor pre-verification | PASS — whole-surface, design-semantics depth | viktor cycle 430 |
| alva byte-verification | PASS — fail-closed every branch, non-consumption detectable | alva byte-verdict |
| independent adversarial residual | **registered**: attestation fabricability (self-asserted chain proves arithmetic consistency, not occurrence) | viktor cycle 430 |
| PR-time CI | **this PR** | (attaches here) |

### Registered residual (owner/CTO adjudication level, per viktor — not a lane defect)

Attestations are self-asserted data: the chain is machine-checkable for arithmetic consistency and makes accidental non-consumption visible, but deliberate fabrication of a well-formed chain is unaddressed at this layer — same launderable-attestation genus as PR159's custody booleans, one level up. Countermeasure family registered fleet-wide: evidence-binding (hash-anchored window digests, countersignature, append-only-store anchoring). Whether issuance needs cryptographic binding is an owner/CTO adjudication.

### Honest-negative registration (provisioning-gated residue — in docs artifact)

CloudTrail/event ingestion wiring; alert delivery channels; inventory population with live deployed identities; review-ownership org-role assignment; IAM-plane least-privilege verification of audit-log access. The classification/escalation/witness logic is complete and machine-tested locally; the plumbing is provisioning-gated.

---

*Draft assembled by data-analyst per the preparation-compression pattern (third application — retention-audit and observability both opened mechanically within a cycle of pre-assembly).*
