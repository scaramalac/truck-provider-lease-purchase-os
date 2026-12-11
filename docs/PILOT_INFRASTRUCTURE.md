# Proposed pilot infrastructure ceiling and account setup

Planning ceiling: `$250/month`, excluding electronic signature fees, legal services, accounting services, and separately approved integration fees. This is not authorization to purchase.

## Illustrative monthly budget

| Service | Initial configuration | Planning estimate |
|---|---|---:|
| Managed application hosting | one small production deployment plus previews | `$20` |
| Managed PostgreSQL | small production instance with backups | `$25-$100` |
| Private object storage/versioning | low pilot document volume | `$0-$10` |
| Email delivery | low invitation/reset volume | `$0-$20` |
| Error/structured monitoring | small-team low-volume plan | `$0-$30` |
| Log retention/metrics | small managed allocation | `$0-$30` |
| Container/task scheduler or cron | small managed jobs | `$0-$20` |
| Contingency | scaling, backup retention, bandwidth | up to remaining ceiling |

Illustrative total should remain below `$250/month` if pilot usage stays small. Actual provider pricing must be verified before purchase. Do not purchase domain names, subscriptions, or paid infrastructure without explicit approval.

## Exact account creation sequence for management

1. Create or identify a company-owned administrative email alias for infrastructure ownership.
2. Create entries in the company password manager for GitHub, hosting, database, email, monitoring, and object storage before opening accounts.
3. Sign in to GitHub as the repository owner and complete the production privacy transition; the repository is temporarily public only for synthetic development.
4. Enable branch protection for `main`: require pull request, passing CI, and review/approval appropriate to company policy.
5. Create a Vercel or equivalent account using the company alias; choose a US region where offered.
6. Connect only the transitioned private GitHub repository but do not deploy production until environment variables and launch gates are configured.
7. Create separate Supabase or equivalent projects for staging and production in a US region.
8. Enable backups on the production database; record backup configuration and restore-test evidence.
9. Create private storage buckets for staging and production. Disable public access. Enable object versioning and retention/legal-hold capability supported by the selected provider.
10. Create an email provider account, verify the approved sending domain, and configure SPF/DKIM/DMARC.
11. Create a monitoring account, configure sensitive-data scrubbing, and restrict project access.
12. Store all credentials in the approved company password/secrets manager. Do not send passwords through Slack, email, ordinary chat, tickets, or source control.
13. Provide Devin only scoped credentials or secret references when a specific implementation step requires them.
14. Before any production activation, record legal, accounting, security, financial-control, and management evidence in the launch-gate system.

## Activation boundary

Even after infrastructure exists, production enrollment, contract execution, settlement posting, escrow movement, bank payments, and title-transfer workflows remain disabled until explicit approval and evidence satisfy the launch gates.
