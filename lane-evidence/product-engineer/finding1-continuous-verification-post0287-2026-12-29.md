# FINDING-1 continuous verification — genuine-execution suite green post-0287 (product-engineer, 2026-12-29)

Continuous-verification discharge per lane role (mission queue empty — PR193/PR194 merged 2026-12-27).

`tests/unit/step-up-ceremony-genuine-execution.test.ts` **5/5 PASS** against the current
merged estate (verify DB at tip 0287, 283-migration chain, isolated lease_purchase_os_pe_verify):

- every adjudicated management-plane role completes the genuine ceremony end-to-end
- pure contractor refused at the membership predicate (defense-in-depth intact)
- future unlisted registry role denied (positive-enumeration fail-closed pinned)
- revoked membership refused; TOTP replay refused

The suite is mutation-discriminating by construction (predicate reversion, contractor-inclusion,
enumeration-removal, revoked-clause-removal each kill a specific atom), so 5/5 at the current
altitude byte-certifies the FINDING-1 repair survived the 0285/0286/0287 ceremony-evolution
wave intact — the provenance alignment and predicate composition migrations composed with the
repair rather than regressing it.

Harness note: the suite required the genuine runtime-lane env-override loop inline (shell-reaping
hazard live); postgres liveness verified first per doctrine.
