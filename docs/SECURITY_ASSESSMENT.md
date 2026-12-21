# Security assessment — development checkpoint

Assessment date: 2026-12-11. Scope: application source in the temporarily public synthetic-development repository, PostgreSQL controls, synthetic-data local/CI validation. This is not a production security certification or penetration-test report.

## Implemented and verified controls

| Domain | Implemented control | Validation evidence |
|---|---|---|
| Authentication | bcrypt passwords, hashed expiring single-use invitation/reset tokens, session expiration/revocation, throttling | unit/database tests, authenticated Playwright tests |
| MFA | encrypted TOTP secrets, mandatory privileged MFA, replay consumption, controlled rotation/reverification | auth security tests, E2E MFA setup |
| Authorization | server-side permission checks, permission-aware landing, `/forbidden`, organization selection, contractor scoping | unit and browser tests |
| Tenant isolation | forced RLS, composite tenant-aware foreign keys, organization/contractor database context | direct database tests and application tests |
| Sessions | HttpOnly SameSite cookies, production Secure flag, token hashes only | auth implementation/tests |
| Documents | private storage outside `public/`, type/size/signature validation, SHA-256, classification/legal-hold/immutability metadata, one-time short-lived download tokens | document security/storage tests, independent UI test |
| Audit | append-only ordinary access, actor/entity/request/version metadata, no secrets in audit payloads, hash chain, independent verifier | audit-chain tests, `npm run verify:audit-chain` |
| Ledger | balanced transactional posting, batch/period/legal-entity controls, separation of duties, reversal-only correction | database unit tests and settlement E2E |
| Launch gates | server and database enforcement for consequential production actions | launch-gate tests, lifecycle simulation evidence |
| Integrations | strict CSV validation, duplicate/replay protection, corrections/voids, exact integer-cent control totals, no live write-back | unit/browser/independent adversarial tests |
| Public export | explicit allowlist, baseline empty | `npm run export:public` |
| Secrets/dependencies | `.env` and `.env.operations` ignored, targeted secret scanner, npm audit in CI | CI workflow |
| Backup | coordinated database/document restore validation, migration/runtime role separation | `npm run test:backup-restore`, CI artifact |

## Important limits

1. Database audit-chain hashing is tamper evidence inside the database. A privileged database attacker or migration owner could alter or regenerate records. Independent immutable/off-platform retention is required before production.
2. Document immutability is metadata/database protection plus local private filesystem controls. It is not WORM/object-lock storage.
3. Local malware scanning is heuristic and quarantine-oriented; it is not a production-grade malware engine.
4. Custom authentication has automated coverage but has not undergone independent production security review. Managed authentication migration remains a legitimate management option.
5. CSRF risk is reduced by SameSite=Lax cookies and server-action same-origin behavior, but production deployment should include framework-specific verification, security headers, and penetration testing.
6. Security headers, rate limiting at edge/WAF, bot controls, production monitoring, intrusion detection, email delivery, secret rotation procedures, and incident-response integrations are not yet production-configured.
7. Browser tests are primarily Chromium. Production UAT should include Firefox and Safari/WebKit plus real mobile devices.
8. Automated tests validate many adversarial cases but do not equal a complete independent penetration test.

## Privileged execution review

`systemDb` bypasses tenant RLS and is limited to server-side controlled paths: migrations, synthetic seeding, authentication bootstrap, invitation/reset confirmation, controlled document token issuance/validation, audit insertion, validation scripts, and tests. It must never be exposed through route parameters or browser code. Any additional use requires security review because application-layer authorization becomes the primary control.

## Production security requirements before pilot

- managed PostgreSQL with network restrictions, least-privileged runtime/migration roles, encryption, backups/PITR;
- private object storage with versioning, retention/legal hold/object lock, signed URLs, malware scanning/quarantine;
- managed secret storage, rotation schedule, no secrets in chat/tickets/source;
- email provider with verified domain and SPF/DKIM/DMARC;
- structured monitoring with sensitive-data scrubbing and alert routing;
- security headers/CSP review, dependency update process, vulnerability management;
- immutable/off-platform audit retention and periodic independent hash verification;
- restore drill in production-like infrastructure;
- independent penetration test or security review appropriate to pilot risk;
- incident-response contacts, escalation, legal-hold, breach-assessment procedure.

## Residual risk conclusion

The synthetic development implementation contains meaningful layered controls, but production activation remains high risk until external infrastructure, immutable evidence retention, malware scanning, monitoring, legal/accounting approval, and independent security validation are complete.
