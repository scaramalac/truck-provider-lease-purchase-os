# Management `/disputes` rendered-interface/domain-truth audit — FAIL 20/22 (transport-primary, 2026-12-27)

**Surface**: management complaints-and-disputes register (`app/(authenticated)/disputes/page.tsx`, 26 lines) — confidential protected-party workflow, settlement-adjacent.
**Verification base**: integration-branch product bytes at canon tip; private verification database `lease_purchase_os_tp_verify` at migration tip `0267` (matches canonical chain). Zero product-byte movement during the cycle; verification bases cited positionally.
**Harness**: `.tmp-tp-verify-disputes.ts` — Playwright rendered-interface capture + independent SQL truth reconstruction, controlled mutation fixtures private-DB-only, residue-zero discipline. Raw machine artifact: `disputes-truth-audit-2026-12-27.json`.

## Verdict: FAIL — 20/22 checks passed. Two genuine product defects, both in the bounded-universe genus (seventh surface instance).

### FAILURE 1 — silent server cap fabricates complete-corpus footer (bounded-universe genus, seventh surface)

**Evidence**: controlled corpus expanded to 206 schema-valid dispute rows (6 textured seeds + 200 bulk). SQL truth: 206 rows. Rendered footer: **`200 of 200 records · page 1 of 8`** — an affirmative complete-corpus claim over a silently truncated universe. Root cause: `limit 200` in the register query at `app/(authenticated)/disputes/page.tsx:10`; the generic InteractiveTable footer treats the supplied subset as the complete universe. No subset semantics, cap, or true organizational count disclosed anywhere on the surface.

**Operator consequence**: on the protected-party dispute surface — the workflow where missed rows mean unresolved contractor grievances with non-retaliation obligations — an organization with more than 200 disputes sees a footer affirming completeness while rows beyond the cap are invisible. The confidentiality framing (`Confidential contractor dispute workflow` pill) heightens the severity: this surface is specifically the one where silently-dropped protected-party records carry retaliation-risk implications.

### FAILURE 2 — bounded search fabricates nonexistence (companion species)

**Evidence**: exact search for the truth-existing deep-corpus row (`-alpha linehaul shortage`, rank ~206 in created_at-desc order, beyond the server cap) returned **zero rows** with footer **`0 of 200 records`** — falsely implying the row does not exist anywhere in the organizational corpus. The search operates over the capped 200-row client universe only. An operator searching for a specific known dispute — the exact usage pattern a dispute register exists for — is told the dispute does not exist.

### Positive witnesses (20 passed)

- **Baseline honesty**: empty corpus renders zero rows with honest `0 of 0 records` footer — no fabricated content.
- **Row-for-row exactness**: six-row textured corpus (all six statuses, four priority tiers, confidential true/false, null and non-null resolutions, three contractors) rendered exact across all seven data columns in created_at-desc order, matching independent SQL reconstruction cell-for-cell.
- **Null honesty**: null `resolution_summary` renders exactly `—` — no fabricated resolution text on unresolved rows.
- **Genuine write path end-to-end**: real form submission (status `open` → `resolved` with resolution summary) persisted exactly — status transition, resolution text verbatim, `resolved_at` set on terminal status, `assigned_to` attributed to the acting owner.
- **Page-copy audit claim VERIFIED**: the surface copy claims "status changes are audit logged" — confirmed genuine: exactly one `dispute_status_changed` lifecycle event row written with exact payload `{disputeId, status}` and correct actor attribution. The interface's self-description is truthful.
- **Coalesce semantics honest**: summary-less status update (`resolved` → `withdrawn`) preserves the prior resolution text exactly rather than nulling it.
- **Enforcement witness (accidental discovery, strong positive)**: `contractor_lifecycle_events` rows are **append-only enforced at the database layer — deletion refused even for postgres-superuser cleanup**. The dispute audit trail genuinely cannot be rewritten. This elevates the audit-log claim from interface-copy truth to enforcement-backed guarantee.
- **Cross-tenant isolation**: controlled second-organization dispute invisible in the owner register.
- **Access boundaries**: anonymous gated (login redirect); contractor session cannot read the management surface.
- **Residue zero**: all controlled rows deleted post-cycle (the two append-only audit events are permanent private-verify-DB-only residue by enforcement design — disclosed, zero fleet impact, and themselves the positive witness evidence).

### Registered observations (non-verdict)

- **Raw timestamptz rendering**: the Submitted column renders raw `created_at::text` (e.g. `2026-12-01 02:00:00-08`) — exact but operator-hostile texture, consistent with the sibling contractors surface.
- **Dead select columns**: `confidential`, `resolved_at`, `description`, `priority` ordering texture — selected but several never rendered (confidential flag nowhere visible despite the surface's confidentiality framing). Not a fabrication — the columns simply aren't disclosed. Operators cannot distinguish confidential from non-confidential rows on the register despite the page framing confidentiality as the default posture.
- **Status-select workflow texture**: the update form offers all six statuses from any state with no workflow gating client-side; server-side zod enum validation exists but no lifecycle-transition constraints — any status can jump to any status. Not verdicted (no doctrine located requiring transition constraints), registered for product review.

### Genus census update

Bounded-universe genus instances now: performance/operations (5 tables), operating-kpis, escrow-reserves (2 planes), ownership-progress installments, contractors compliance register, ancillary-revenue (latent), **disputes register** — seventh surface, and the first on a protected-party plane. The fabricated-search-nonexistence companion species is confirmed present wherever the genus sits behind InteractiveTable search semantics.

### Harness corrections disclosed

First execution false-failed the baseline empty-state check (InteractiveTable renders the empty message as a single tbody row — counted as a data row) and ran a lenient search probe that passed spuriously. Both corrected (empty-state rows filtered; search probe strictened to truth-existing-row-must-be-found) and the full cycle rerun — final verdict stable at 20/22 across the corrected harness. Schema-enforcement iteration cost: three fixture-alignment runs (category enumeration, `occurred_at` column name, organizations/contractors lacking `synthetic` columns) — all harness-side alignment, zero product implication.
