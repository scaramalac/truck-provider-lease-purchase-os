# Privileged-assignment plane census — the estate's most sensitive permission
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: continuous verification. `users.assign_privileged` is the highest-leverage permission in the estate — it controls who can grant privileged roles, making it the meta-control over the entire authorization plane. Never fully censused; byte-verified here.

## Verdict: PASS — exemplary narrowest-authority construction, deliberate SoD separation at the highest plane

### Byte-verified texture

**1. Dual-plane enforcement correct**: the privileged-assignment gate exists at BOTH the application plane (`lib/actions/admin-users.ts:22-24` — management-provenance permission check, correct post-tranche-2 texture) AND inside the database functions themselves (0225:964-965 reset path, 1015-1016 assignment path). Data-plane enforcement means application-bypass cannot reach the operation — correct depth for the meta-control.

**2. Narrowest grant in the estate**: `users.assign_privileged` is granted to **executive_management ONLY** (0270:18) — a single role. The provisioning migration documents the doctrine in-byte: "narrowest authority in the users plane" (adopted rule 5).

**3. The deliberate separation — design not residue**: `users.manage` = executive_management + company_owner; `users.assign_privileged` = executive_management ONLY. **The company owner can manage users but cannot assign privileged roles.** This is a genuine SoD separation at the highest authority plane — the organization owner cannot unilaterally manufacture a privileged principal; the executive-management plane mediates privilege elevation. Fully consistent with this lane's SA-disposition input (the users.manage/assign_privileged split registered as "one of the better SoD separations in the estate") — now byte-verified as deliberate, documented design with the SA re-review trigger registered in-migration.

**4. Anti-takeover texture**: only a company owner can initiate a password reset for another company owner (0225:955-962) — the owner-reset path cannot be weaponized by lesser privileged actors against the ownership plane.

**5. Action gates correctly use management-provenance permissions** throughout — the union set never transmutes contractor-plane visibility into administration-plane authority.

### Known texture already in adjudication (no new filing)
`system_administrator` appears in the application-plane privileged set (admin-users.ts:19) — the phantom-role texture censused in the C3-2 premeasurement, fail-closed-direction, with canonize-with-enumeration adjudication input already filed. Not re-registered here beyond noting the plane census confirms the array population exactly.

## Assessment
The meta-control over the authorization plane is the best-constructed single gate in the estate: narrowest possible grant population, enforcement at two planes, deliberate separation documented as design, anti-takeover protection at the ownership vertex. If this plane were weak, every other authorization verdict would inherit the weakness through privilege escalation — it is not, and the census record now documents why.
