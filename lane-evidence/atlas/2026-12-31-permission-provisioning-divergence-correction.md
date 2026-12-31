# Census atom 66 — CORRECTION + permission-provisioning divergence byte-evidence (2026-12-31)

## 1. Correction to atom 65 (census self-correction discipline)

Atom 65 filed the privileged-assignment stratification doctrine from STATIC byte-read of
migration 0270 ("users.assign_privileged: executive_management ONLY"). Live-DB byte-measurement
of the frozen snapshot contradicts the migration text:

```
select role_code,permission_code from role_permissions where permission_code like 'users%':
  company_owner|users.manage
  company_owner|users.assign_privileged     ← contradicts ratified enumeration
  system_administrator|users.manage          ← "dead vocabulary per ratification section 5"
```
executive_management (39 permission rows) holds NEITHER users.manage NOR users.assign_privileged.

Migration 0270's own commentary byte-names this exact condition: the literals were
"gate-checked inside auth control-plane functions since their authorship but never
migration-registered or granted; production-dead-by-construction, seed-masked." The ratified
enumeration (executive-only) is either not yet applied to the snapshot DB or was re-masked by
seed execution after migration. Either way: **the live estate contradicts its own ratified
permission lattice** — the exact zero-as-fact/frozen-referent doctrine violation class at the
authorization plane. The migration files are canon; the running system is the truth operators
experience. This divergence is byte-evidence for the release-tester's pre-production checklist:
permission-provisioning verification must diff live role_permissions against migration-ratified
enumeration, not trust migration presence alone.

## 2. Correction of the arrangement path

The atom-65 arrangement conclusion (exec-grant path required) was correct under the migration
text but wrong for the live estate: owner DOES hold users.assign_privileged in the snapshot DB.
reconapprove's `/forbidden` on /administration is now byte-explained without any additional
gate hypothesis: executive_management genuinely lacks users.manage in the live provisioning.
The correct arrangement path in the live estate: owner assigns independent_auditor to
chainreview directly — the original path. The earlier owner-side failures were the user-list
rendering question (zero userId inputs), not permission stratification.

## 3. Open measurement: administration user-list render

The decisive question — why the administration console renders zero user rows for owner despite
membership/permission/MFA conditions byte-verified satisfied — remains open due to measurement-
environment failure (section 4). The render path byte-read shows rows come from
`admin_identity_console_projection(sessionTokenHash, org)` whose caller-permission check passes
for owner. Hypotheses byte-narrowed: (a) hydration/timing artifact in first probe (probe ran
2.5s after nav on a degraded server); (b) runtime_actor_role_policy lane check failing silently;
(c) genuine product defect in the projection. Requires fresh-environment measurement.

## 4. Infrastructure-degradation byte-evidence (measurement-environment failure catalog)

During this round the measurement environment degraded host-wide in a previously unobserved
mode, byte-catalogued for the infrastructure doctrine corpus:
- Next.js production server recurring death (exit 127) — known mode, restart procedure documented
- NEW: loopback connection degradation affecting node runtime AND chromium but NOT curl/psql:
  node `fetch` to a trivial self-hosted loopback server hung >6s while curl completed in 20-300ms;
  chromium `goto` timed out even with `domcontentloaded` on a fresh server confirmed serving curl
- Zombie chrome-headless-shell accumulation (4+ processes) from killed probes — partial contributor
  but not the root cause (failures persisted after taskkill)
- Server restart procedure friction: git-bash nohup/setsid detachment unreliable on Windows;
  persistent-shell foreground launch is the working pattern

Doctrinal significance: measurement must never be certified against a degraded environment —
the census's own reproducibility atom (61) established environment-invariance for render-depth,
but interaction-depth measurement requires loopback integrity that this host intermittently
loses. All probes in this round's final hour are VOID as product evidence; the honest-absence
discipline applied to measurement itself.
