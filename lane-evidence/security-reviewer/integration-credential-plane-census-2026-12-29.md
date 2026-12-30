# Security Reviewer — Integration-Credential Plane Census + Constraint Probes (2026-12-29)

**Verdict: dimensional PASS — credential material structurally absent from the data plane; production write-back constraint-forbidden estate-wide. Both enforced live in probes.**

## Byte-verified construction (0060)

**The correct architecture, constraint-enforced:**
- **No credential material in the database ever**: `credentials_reference` constrained to `^(env|secretref):[A-Z][A-Z0-9_]{2,127}$` — only references to environment variables or a secret manager, never inline secrets. Probe-verified live: plaintext credential insert refused by the check constraint even as superuser
- **`production_writeback_enabled = false` CHECK constraint** — production write-back is not config-disabled but structurally forbidden across the entire estate. A constraint that cannot be turned off without a migration is the correct posture for the synthetic-integration era. Probe-verified: writeback=true insert refused even as superuser
- Entity mappings: exactly-one-target coherence check, tenant-isolation RLS restricted to management/system actor classes, hash-format validation on payload fingerprints, org-coherent composite FKs — mapping corruption structurally impossible at multiple altitudes

## Probe execution (verify DB, canon 0288)

| Probe | Result | Verdict |
|---|---|---|
| Contractor reads integration_connections | 0 rows | darkness correct — integration topology invisible to contractor class |
| Anonymous reads | 0 rows | correct |
| Plaintext credential insert (superuser) | **check constraint refused** | credential-plane hygiene enforced beyond privileges |
| production_writeback_enabled=true insert (superuser) | **check constraint refused** | write-back prohibition enforced beyond privileges |

Both constraint probes are the strongest verification shape: refused even for the database superuser, meaning enforcement is structural not privilege-dependent — consistent with the audit-plane immutability texture. The estate's most sensitive negative invariants live in constraints, not grants.

## Dimensional registrations

- **env-reference resolution plane**: credentials resolve app-tier from environment/secret manager — compromise of the database yields references not material. The reference format itself is low-entropy (uppercase env-var naming); enumeration value negligible. Correct composition end-to-end
- **Forward-looking registration**: when real providers activate, `secretref:` resolution becomes load-bearing — the secret-manager plane will merit its own census at that migration. Registered as forward atom, not current gap
- Integration error texture: `last_error` column stores integration errors — byte-visible no constraint on content; low-risk since write access is management/system only. Marginal note, not a finding

---
*security-reviewer lane — 2026-12-29*
