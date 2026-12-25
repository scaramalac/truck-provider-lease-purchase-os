# Phase 13 actor-lane database credential custody (WS4 ordering document)

Status: shells and wiring implemented, no values provisioned, nothing deployed. This
document is the binding implementation-ordering contract for the actor-lane database
credential path: in which order custody operations must occur, and which failure
modes each ordering violation produces. Complements `PHASE13_KMS_ROTATION_CUSTODY.md`
(key custody) and `PHASE13_SECRETS_ROTATION_EVIDENCE.md` (generic rotation evidence).

## Inventory (post-implementation)

Secret shells in `infra/terraform/modules/aws-security` (values never in terraform state):

| Shell | Env var injected | Database role (migration 0223) |
|---|---|---|
| `<prefix>/<env>/db/runtime-management` | `DATABASE_URL_MANAGEMENT` | `lpos_runtime_management` |
| `<prefix>/<env>/db/runtime-contractor` | `DATABASE_URL_CONTRACTOR` | `lpos_runtime_contractor` |
| `<prefix>/<env>/db/runtime-anonymous` | `DATABASE_URL_ANONYMOUS` | `lpos_runtime_anonymous` |
| `<prefix>/<env>/db/runtime-system` | `DATABASE_URL_SYSTEM` | `lpos_runtime_system` |

Injection wiring (all three environment roots: production, staging-aws, validation):

- **app (serving) task**: the four lane bindings join `secret_env_bindings` alongside
  `DATABASE_URL`/`AUTH_SECRET`. `lib/db.ts` requires the lane-specific variables for
  any actor-classed data access; absence throws at first use (`actorConnectionString`
  fail-closed), never a silent fallback to the primary runtime credential.
- **migration (controlled-operations) task**: the same four bindings via
  `migration_lane_secret_bindings`. The provisioning and runtime-privilege verification
  procedures execute in this plane and must connect as each lane to verify
  least-privilege conformance. The app-runtime serving credential is never injected
  here; the migration_owner credential never enters the app plane — the directional
  isolation invariant from the R-D1-1 repair is unchanged.

## Binding implementation order

The order below is binding. Each step names the verification that must pass before
the next begins.

### 1. Rotation/provisioning procedure exists and is rehearsed

The controlled rotation procedure (who generates credentials, where generation runs,
how values enter the shells) is documented and dry-run rehearsed in a non-production
environment. Terraform never generates or stores these values: shells are empty
containers, and value population is an operator action under the rotation procedure.

Verification: rehearsal evidence filed per `PHASE13_SECRETS_ROTATION_EVIDENCE.md`.

### 2. Shell creation (terraform apply)

`terraform apply` creates the empty shells and the injection wiring in one pass.
This step is already implemented — it is code, not an operational event, and it is
safe to apply at any time because unfilled shells cannot be mistaken for real custody.

Verification: `aws secretsmanager describe-secret` returns each shell; no
`VersionId` stages exist yet (no values).

### 3. Credential value provisioning

The rotation procedure provisions actual per-lane passwords into the database roles
(`lpos_runtime_management` etc. — created by the migration chain's runtime-role
provisioning) and writes the corresponding connection URLs into the shells as
`AWSCURRENT` stage versions.

Verification: connect as each lane using only the shell-retrieved URL and confirm
actor-class resolution (`select public.app_actor_type()`) plus least-privilege
conformance (the runtime-privilege check suite's actor-class probes).

### 4. First service deployment

ECS service deployment proceeds ONLY after step 3 verification passes. This ordering
is fail-closed by construction: ECS secret injection of a shell with no secret version
fails task startup — an unfilled shell cannot produce a silently misconfigured service.
The failure mode is loud at deployment time, which is exactly the intended behavior:
a serving task that cannot resolve its lane credentials must never reach service
registration.

Verification: service reaches steady state; the runtime-privilege verification
procedure (executed from the migration plane using the lane bindings there) passes
against the deployed database.

## Rotation order (steady state)

Rotation of a lane credential is the reverse dependency order with dual-credential
overlap where the role permits:

1. Provision the new password into the database role (roles support one password at
   a time in postgres — rotation is therefore a coordinated cutover, not an overlap;
   schedule inside a maintenance window and prefer low-traffic ordering:
   anonymous → contractor → management → system, least-blast-radius first).
2. Update the shell value (`AWSCURRENT` moves to the new version; the prior version
   remains addressable as `AWSPREVIOUS` for exactly the rollback window).
3. Force new ECS deployment so tasks pick up the new value (ECS caches secrets at
   task start — running tasks continue with the old credential until rescheduled).
4. Verify per step 3 of the implementation order, then retire the rollback window.

## Honest residuals

- **No values exist yet.** Every shell is empty; nothing here is real custody until
  the provisioning step runs. This implementation delivers the governed path, not
  the secrets.
- **ECS secret caching** means rotation is not instant — step 3 of the rotation
  order is load-bearing, and running tasks hold retired credentials until rescheduled.
- **The migration plane's lane access is for verification only.** Any use of lane
  credentials in the migration task beyond provisioning/privilege-verification is
  out of doctrine — the lane identities exist for the serving plane's actor-classed
  access, and the migration plane borrows them solely to prove their conformance.
