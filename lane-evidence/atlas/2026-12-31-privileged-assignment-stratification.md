# Census atom 65 — privileged-role assignment stratification: a fifth SoD axis byte-measured (2026-12-31)

Continuation of atom 64 (verified-stage independence lattice). While arranging the terminal
verified-stage positive, the census byte-measured the estate's privileged-role assignment
lattice — itself a previously uncensused doctrine plane.

## 1. The stratification byte-read

Migration 0270 (`users_permission_provisioning`), adopted rule 5 — narrowest authority:
**`users.assign_privileged` is granted to `executive_management` ONLY.** Even `company_owner`
cannot assign privileged roles. The privileged set byte-enumerated in
`app/(authenticated)/administration/page.tsx`: company_owner, executive_management,
financial_controller, accounting, compliance, legal_counsel, independent_auditor,
system_administrator — all absent from the assign select unless the actor holds
`users.assign_privileged`.

## 2. Runtime enforcement byte-verified at two depths (negative evidence)

- **Render depth**: owner (company_owner, holds `users.manage`) opens the administration
  console — the `independent_auditor` option is absent from the assign select for chainreview.
  The interface does not offer what the principal cannot do. (Probe-measured: two genuine
  assign attempts never carried the privileged role value to the server.)
- **Server depth**: migration 0225 byte-read — `assigning this privileged role requires
  users.assign_privileged` raised inside the DB function; render-depth absence is backed by
  server-depth enforcement, not security-through-omission.
- **Ceremony depth**: the assign attempt correctly triggered the `privileged-step-up-required`
  gate; TOTP ceremony completed byte-exact (`?step_up=recorded` conversion). Elevation is
  necessary but NOT sufficient — authority class, not just ceremony, gates privileged assignment.

## 3. Doctrine significance — a fifth independent SoD axis

The estate's separation-of-duties lattice now byte-measured at five independent axes:
1. evidence submitter vs verifier independence (atom 64)
2. pairwise actor independence across chain stages (atom 63)
3. stage-sequencing enforcement (atom 63)
4. permission stratification per stage, escalating to auditor-class at terminal (atom 64)
5. **privileged-role assignment restricted to executive_management — administration of
   authority is itself separated from ownership** (this atom)

The fifth axis is architecturally the deepest: the company owner cannot self-mint the very
principal class (independent_auditor) whose independence is the control. Privilege-conferral
and privilege-use are separated.

## 4. Arrangement path byte-mapped for the verified-positive terminal measurement

- Active executive_management principal in the estate: `synthetic.reconapprove@example.invalid`
  (byte-verified active grant). Identity entanglement is immaterial: granting is administration,
  not verification — the grantor need not be verification-independent.
- Fixture identity `synthetic.exec@example.invalid` exists but holds no active executive grant.
- Sequence for next round: reconapprove (exec) → administration → assign chainreview
  independent_auditor (with step-up ceremony) → chainreview fires verified with reconciliation
  evidence `31c0eae4-…` → restore grant. All machinery byte-rehearsed; estimated one ceremony
  cycle.

## 5. Measurement-honesty notes

- Harness lesson byte-filed: `details`-collapse state does not survive step-up redirect
  navigation; resubmission probes must re-open collapsible regions after every navigation.
  Two probe iterations byte-document this.
- No silent refusal evidenced: every negative outcome in this round was harness-artifact or
  render-depth-absence, not product silence. The conversion-transparency record on the
  administration plane remains clean.

## 6. Addendum — arrangement execution attempt byte-evidence (same round)

Executed the byte-mapped path: reconapprove (active executive_management grant in org
c20d6035 byte-verified) logged in genuinely and navigated to /administration. Result:
`/forbidden` — despite executive_management holding `users.manage` per migration 0270
byte-read. The administration surface therefore imposes an additional gate beyond raw
permission possession — candidates byte-narrowed for next round: step-up elevation required
even for surface READ (not just mutation), session-class requirements, or membership-status
interaction. This unexpected refusal is itself consistent with the estate's defense-in-depth
texture but requires byte-resolution before the grant arrangement can proceed. The
verified-stage terminal positive remains exactly one arrangement resolution away; all other
machinery (reconciliation evidence 31c0eae4, chain-complete consent f9c52c32, chainreview
independence) is byte-staged and waiting.
