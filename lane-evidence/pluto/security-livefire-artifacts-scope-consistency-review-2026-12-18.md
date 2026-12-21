# PLUTO — Security supplementary live-fire artifacts scope/consistency review (2026-12-18)

Narrow group review only; no re-execution, no implementation, no batch action. Reviewed exact artifacts:

| artifact | sha256 | source commit |
|---|---|---|
| `lane-evidence/security-reviewer/rls-tenant-isolation-livefire-2026-12-18.md` | `ed5460a7de19a803f03d3803d2f86f0289db583a67cd79c93d6e74629d453f25` | `989e42df` |
| `lane-evidence/security-reviewer/rls-contractor-isolation-livefire-2026-12-18.md` | `fcfc5454160c69696e2384277b8b8e1b3fd43d158770344ec6d0c6a9558719b5` | `431409d9` |
| `lane-evidence/security-reviewer/ledger-integrity-livefire-2026-12-18.md` | `9ad435836f4a1c0789660b9effb38537455c531c82e53d9f837f794d6d854d22` | `01931067` |

## Verdict: scope/consistency ambiguities found — classify all three supplementary-only pending independent re-execution with bound outputs

These artifacts are useful exploratory scratch evidence. They are not presently reliable as final batch, certification, authentication/authorization, or binding security evidence.

## Findings

### 1. Scratch-composition wording remains inconsistent and partly overclaimed

- Tenant-isolation artifact says “exact batch-candidate bytes” and “composed trio+hash-only tree == exact batch candidate content for schema purposes.” No authoritative final batch candidate exists yet, so “exact batch-candidate bytes” is wrong.
- Contractor and ledger artifacts use the better “not the final batch candidate” wording, but still describe the tree as trio+hash-only. Visible composition-scratch events also showed settlement-overlap isolation repair and settlement-matrix line re-pin application. Those patches may be schema-neutral, but the artifacts do not accurately enumerate the whole scratch source composition.
- “Migration chain identical, 244/244” may support schema-equivalence for this narrow DB purpose, but it does not make the tree an exact batch candidate. Correct wording should be: scratch integration tree with named patches applied; migration-chain content believed unchanged; not authoritative batch composition.

### 2. Exact machine counts are not bound to reproducible outputs

The artifacts rely on precise counts — 338 rows, 186/195 RLS-enabled tables, 12 contractor rows, 341 journal entries, 1,020 journal lines, and multiple zero-count invariant results — but none binds those counts to a retained command transcript, SQL output artifact, scratch estate digest, or hash-bound evidence file. Because the scratch estate is session-local/ephemeral, these are unverified-as-published observations. They should not be cited as binding machine facts until independently re-executed with outputs preserved.

### 3. Tenant-isolation actor-class evidence is internally limited by the later anti-spoof disclosure

The tenant artifact says probes were executed through `SET ROLE`. The contractor artifact later verifies that `SET ROLE` causes `app_actor_type()` to collapse to `anonymous` when `current_user` differs from `session_user`. Therefore the tenant artifact's “management” rows cannot be treated as verified management-actor behavior; at most they probe the resulting collapsed/anonymous policy path unless direct-role connections were separately used and documented. This does not necessarily falsify tenant isolation, but it materially narrows what the matrix proves.

### 4. Tenant same-org INSERT result is weaker than the table wording suggests

“Passes RLS (fails only downstream NOT NULL)” can show the probe reached a downstream constraint layer, but it is not a successful same-org write. It should be described as an incomplete probe consistent with RLS not firing first, not proof that same-org writes are permitted end-to-end. A valid-row insert rolled back after success would be stronger evidence.

### 5. Contractor-isolation matrix is mostly internally coherent, with one labeling caution

The direct-role contractor probes are logically coherent for the single tested table: own rows visible, missing/wrong contractor GUC fail closed, management remains org-scoped, and cross-org insert is rejected. The `SET ROLE` row is not contractor-class evidence; it is anti-spoof/collapse evidence. The artifact mostly frames it that way, but “PASS-by-design” should not be read as another contractor probe pass.

### 6. Ledger artifact mixes distinct control layers and overgeneralizes positive reachability

- Management `UPDATE 0` after direct-table invisibility proves unreachability, not immutability.
- The management INSERT probe was blocked by `enforce_journal_line_legal_entity`, so it does not prove the posted-entry append-only trigger fired for that probe.
- The superuser posted-entry UPDATE block is strong evidence for append-only enforcement on that path.
- The single malformed draft INSERT blocked by period governance does not prove that all non-governed journal creation is impossible. The concluding sentence that the write path is reachable “only through governed functions by construction” is broader than the shown probes establish.

### 7. No artifact should be treated as auth/certification/final-batch validation

The scratch environment uses synthetic data, direct database probing, and in the related preview setup an MFA bypass/dev server. These artifacts do not validate request authentication, server mediation, production deployment posture, exact final batch bytes, or universal synthetic-estate compliance. The legal-template carrier-identity residual also remains separately blocking/unadjudicated for universal synthetic-estate certification.

## Required classification

Classify all three as **supplementary scratch live-fire observations only**. Before certification use, require independent re-execution on the authoritative assembled exact commit or an explicitly justified schema-equivalent scratch composition, with preserved SQL/probe outputs, exact composition manifest, direct-role methodology where actor class matters, and verdict wording limited to the controls actually exercised.
