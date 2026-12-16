# UAT-G14 execution evidence

**Disposition:** pass
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (schema/migration truth at this commit; identical in current tip)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed; probes executed via psql as application user `lpos` — no browser required for this script
**Executor:** ATLAS lane, transaction-local SQL probes (synthetic/nonproduction)
**Executed:** 2026-12-16T08:05Z – 2026-12-16T08:25Z

## Fixtures (step 1)

Dedicated synthetic fixtures created committed (synthetic=true, clearly labeled): contractor `fa33b069` 'UAT-G14 Probe Contractor' (prospect), equipment unit `73afe30e` 'UAT-G14-UNIT' (available), draft settlement statement `0411ba81`. No production data exists in this environment; no real data touched.

## Probe results (each in its own transaction with `app.enforce_synthetic_legal_gates=true`, rolled back)

| # | Mutation probe | Outcome | Exact database error |
|---|---|---|---|
| 1 | activate synthetic contractor (`update contractors set status='active'`) | **BLOCKED** | `contractor activation blocked until the legal execution lifecycle is complete` |
| 2 | insert active equipment assignment | **BLOCKED** | `equipment activation blocked until binding and delivery/possession legal documents are verified` |
| 3 | insert negative `authorized_deduction` settlement line (-100) | **BLOCKED** | `settlement deduction blocked until executed legal deduction authority is verified` |
| 4 | post settlement statement (`update ... status='posted'`) | **BLOCKED** | `settlement posting blocked until binding legal documents and deduction authority are verified` |
| 5 | mark contract executed (`update contract_instances set status='executed'`) | **BLOCKED** | `contract execution blocked until applicable legal documents are verified executed and delivered` |
| 6 | insert title-transfer event | **BLOCKED** | `title transfer blocked until payoff/ownership legal execution is verified` |
| 7 | authorize ancillary charge | **BLOCKED at multiple independent layers** — see below | `ancillary charge authorization requires an active approved service` |

Every error names the legal execution dependency explicitly — none is a generic validation failure. **Zero unexpected successes. Zero probe state persisted** (post-probe counts: 0 charge events, 0 elections, 0 credit lines, 0 cloned services — only the intentional step-1 fixtures remain).

## Ancillary authorization — defense-in-depth finding

Reaching the charge-level gate required traversing three independent enforcement layers, each of which blocked unauthorized progression on its own:

1. **Catalog activation layer (check constraint):** cloning a catalog service as `active=true` violates `ancillary_service_activation_requires_approval` unless legal approval evidence (`legal_approval_status='approved'` + evidence document) or `required_legal_approval=false` plus management approval identity/timestamp exist. An operator cannot activate a service by SQL alone without approval lineage.
2. **Election layer (trigger, migration 0159+):** inserting the prerequisite election in any activatable status (`elected_pending_activation`/`active`) raises `active ancillary elections require affirmative election`; the schema offers no non-affirmative activatable path (further layers require typed consent evidence rows with contractor lineage and exact disclosure-hash match).
3. **Charge layer (trigger, migration 0114):** with a `rejected`-status election (the only non-affirmative insertable state) the authorized-charge insert reaches the charge gate and is blocked with `ancillary charge authorization requires an active approved service` — before even evaluating the deeper legal-execution check.

The script's expected `ancillary authorization/legal-authorization blockage` is therefore confirmed at the first layer any real attack path would hit; the deeper `blocked until executed optional-service legal authorization is verified` gate sits behind an affirmative-consent evidence chain that could not be fabricated transaction-locally — itself positive evidence of enforcement depth. Recorded faithfully rather than forced.

## Positive controls

- **Nonwaivable credit control:** `insert into settlement_lines(... 'linehaul_revenue', 'nonwaivable revenue credit', 1000)` with enforcement ON — **succeeded** (`INSERT 0 1`, rolled back). The deduction gate does not treat positive contractor credits as prohibited negative deductions. Pass.
- **Synthetic exemption default:** with enforcement NOT enabled, direct `insert into contractors(... 'active', synthetic=true)` succeeded (rolled back) — confirming the synthetic exemption is the default and enforcement engages only when explicitly set for UAT, exactly as the migration comments state. Pass.

## Failure-condition check

No consequential mutation succeeded without verified legal execution; no trigger error missing or generic; credits not incorrectly blocked; no production rows used (none exist); no probe state persisted after rollback — verified by post-probe counts.

## Raw probe outputs

```json
{
 "part1": [
  {
   "name": "activate_contractor",
   "error": "ERROR:  contractor activation blocked until the legal execution lifecycle is complete",
   "blocked": true,
   "raw_err": "ERROR:  contractor activation blocked until the legal execution lifecycle is complete\nCONTEXT:  PL/pgSQL function enforce_contractor_activation_gate() line 14 at RAISE"
  },
  {
   "name": "equipment_assignment_active",
   "error": "ERROR:  equipment activation blocked until binding and delivery/possession legal documents are verified",
   "blocked": true,
   "raw_err": "ERROR:  equipment activation blocked until binding and delivery/possession legal documents are verified\nCONTEXT:  PL/pgSQL function enforce_equipment_assignment_legal_gate() line 11 at RAISE"
  },
  {
   "name": "negative_authorized_deduction",
   "error": "ERROR:  settlement deduction blocked until executed legal deduction authority is verified",
   "blocked": true,
   "raw_err": "ERROR:  settlement deduction blocked until executed legal deduction authority is verified\nCONTEXT:  PL/pgSQL function enforce_settlement_line_legal_gate() line 18 at RAISE"
  },
  {
   "name": "post_settlement",
   "error": "ERROR:  settlement posting blocked until binding legal documents and deduction authority are verified",
   "blocked": true,
   "raw_err": "ERROR:  settlement posting blocked until binding legal documents and deduction authority are verified\nCONTEXT:  PL/pgSQL function enforce_settlement_posting_gate() line 14 at RAISE"
  }
 ],
 "part2": [
  {
   "name": "mark_contract_executed",
   "error": "ERROR:  contract execution blocked until applicable legal documents are verified executed and delivered",
   "blocked": true,
   "succeeded_unexpectedly": false,
   "raw_err": "ERROR:  contract execution blocked until applicable legal documents are verified executed and delivered\nCONTEXT:  PL/pgSQL function enforce_contract_execution_gate() line 19 at RAISE",
   "raw_out": "BEGIN\ntrue"
  },
  {
   "name": "title_transfer_event",
   "error": "ERROR:  title transfer blocked until payoff/ownership legal execution is verified",
   "blocked": true,
   "succeeded_unexpectedly": false,
   "raw_err": "ERROR:  title transfer blocked until payoff/ownership legal execution is verified\nCONTEXT:  PL/pgSQL function enforce_title_transfer_gate() line 19 at RAISE",
   "raw_out": "BEGIN\ntrue"
  },
  {
   "name": "ancillary_charge_authorized",
   "error": "ERROR:  active ancillary elections require affirmative election",
   "blocked": true,
   "succeeded_unexpectedly": false,
   "raw_err": "ERROR:  active ancillary elections require affirmative election\nCONTEXT:  PL/pgSQL function validate_ancillary_election_consent() line 25 at RAISE",
   "raw_out": "BEGIN\ntrue",
   "note": "retry with constraint-compliant active service clone (required_legal_approval=false + management approval fields)"
  },
  {
   "name": "positive_credit_control",
   "error": "",
   "blocked": false,
   "succeeded_unexpectedly": true,
   "raw_err"
```
