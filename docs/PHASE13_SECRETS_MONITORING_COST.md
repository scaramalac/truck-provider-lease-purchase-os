# Phase 13 secrets, monitoring, and cost model

Status: design and validation skeleton. No credentials are provisioned and no paid monitoring service is configured.

## Secrets-management design

1. Secret values live only in the approved company password manager or cloud-provider secret manager.
2. Application configuration stores secret *references*, never raw values.
3. Every environment has a separate secret namespace, for example:
   - `lpos/staging/database/runtime-url`
   - `lpos/staging/database/migration-url`
   - `lpos/staging/database/backup-url`
   - `lpos/staging/auth-secret`
   - `lpos/production/database/runtime-url`
   - `lpos/production/auth-secret`
4. Rotation ownership must be explicit before production use. Record owner, rotation interval, dependent services, rollback procedure, and last rotation evidence.
5. Runtime, migration, and backup database credentials must be different least-privileged roles scoped to their jobs. Browser code must never receive database, storage-write, provider, migration, or backup credentials. Because tables use forced RLS, a logical backup role must be read-only plus explicitly backup-capable (for example provider-native snapshot access or a tightly controlled `BYPASSRLS`/read-all-data role); ordinary table ownership is not sufficient evidence of backup capability.
6. Credentials required only for deployment jobs must not be present in the long-running application environment.
7. Secret scanning remains mandatory before commit and in CI; finding a real credential requires rotation, not just removal from the latest commit.

## Monitoring design

Minimum monitoring outcomes before pilot consideration:

| Area | Required signal | Sensitive-data rule |
|---|---|---|
| Application availability | uptime check for `/login` and health endpoint when one exists | no session cookies or credentials |
| Application errors | structured exception/error rate by release SHA | scrub passwords, tokens, MFA secrets, document contents, settlement files, raw payloads |
| Database | connection saturation, migration job failure, backup failure | no row contents or personal data |
| Audit chain | scheduled verification failure or unexpected chain discontinuity | export hashes/metadata only |
| Backup/recovery | backup age and restore-test status | manifest hash and timestamps only |
| Storage | quarantined files, unauthorized-access denials, missing object/hash mismatch | no document bytes |
| Cost | monthly spend versus approved ceiling | provider/account identifiers only |

`infra/monitoring/alerts.yml` is provider-neutral alert intent, not a deployed monitoring configuration.

## Cost model

The existing pilot ceiling remains `$250/month` unless management changes it. The model below is a control structure, not a purchase approval.

| Cost center | Staging control | Production pilot control | Review metric |
|---|---|---|---|
| application hosting | one small staging deployment | one small production deployment | monthly fixed cost + build minutes |
| database | small staging instance, pause/delete when idle | small production instance with backups | instance cost + backup storage |
| object storage | synthetic low volume | low pilot document volume | stored GB + requests + retention cost |
| email | test/synthetic recipients only | approved low-volume domain | messages/month |
| monitoring | free/low tier where possible | scrubbed low-volume retention | events/GB retained |
| scheduled jobs | manual or low-frequency staging jobs | controlled backup/audit/export jobs | invocations/runtime |
| contingency | stop nonessential services first | management review before scaling | variance against ceiling |

Cost-control acceptance criteria:

1. staging can be suspended or destroyed without affecting production evidence;
2. every paid service has a named owner and cancellation/rollback path;
3. monthly projected cost is recorded before purchase;
4. alert is triggered before spend exceeds the approved ceiling;
5. no service is purchased only to satisfy this skeleton.

## Implementation dependencies

- provider selection and management approval;
- company-owned secret manager namespace;
- deployment pipeline or controlled operator workstation;
- managed backup/PITR capability;
- monitoring provider with sensitive-data scrubbing;
- production-like restore drill using synthetic or approved anonymized data only.
