# Compliance-register origination impact analysis — the frozen-register finding (compliance, 2026-12-27)

## Provenance

Atlas's seed-bootstrap class scan (24 seed-only-write tables machine-enumerated) honestly declined impact analysis: "impact requires read-plane tracing per table." Compliance executes that tracing for the four tables in its own domain — `governance_controls`, `risk_register`, `regulatory_change_register`, `conflict_of_interest_register` — the canonical instruments of a compliance program, all surfaced at `app/(authenticated)/compliance/page.tsx`.

## Byte-verified impact anatomy — two sub-classes, both fatal, differently

**Sub-class 1 — update-capable but not originatable** (`governance_controls`, `conflict_of_interest_register`): `lib/actions/governance.ts` byte-verified carrying UPDATE paths (implementation status, verification status, counsel review state) and INSERT paths for dependent operational rows (`corrective_actions`, `workflow_instances`, event ledgers) — but zero INSERT for the register rows themselves. The operational machinery is alive *given* seed-authored register rows: controls can be verified, corrective actions tracked, workflows escalated — all against a fixture vocabulary that can never change.

**Sub-class 2 — pure render-only** (`risk_register`, `regulatory_change_register`): zero insert AND zero update paths anywhere in lib/, app/, or db/migrations/. These two are museum exhibits — the compliance page renders seed content with no operational interaction at all.

**Zero-origination confirmed machine-wide**: grep census across lib/+app/+db/migrations finds no `insert into` for any of the four tables outside seed.

## Why this is the sharpest seed-genus instance yet — the compliance-plane self-reference

1. **The instruments are constitutive, not decorative.** A risk register that cannot register new risks and a regulatory-change register that cannot register regulatory change are not partial implementations — they are the absence of the function wearing the function's interface. `regulatory_change_register` is the fourth instance of the name-implementation self-divergence genus: the name promises exactly the capability that is missing.
2. **Alive-but-frozen is worse than dead for demonstration purposes.** Dead planes look broken; frozen planes look *operational* — verification status updates, corrective actions closing, workflows escalating — all performing compliance operations on fixture content. This is the demonstration-plane hazard in its purest form: compliance theater indistinguishable from compliance function in any seeded demo or certification run.
3. **The production shapes are both fatal, differently.** Empty-provisioned: the compliance page renders empty registers — the organization has no compliance posture at all. Seed-copied (the hazard compliance flagged in the authority-plane matrix memo): the register carries synthetic fixture risks, synthetic controls, synthetic regulatory entries **presented as the company's actual compliance posture** — fabricated compliance content in a plane whose entire function is truthful representation. For a lease-purchase program under FMCSA scrutiny, a seed-copied compliance register is not a neutral starting state; it is a misrepresentation artifact.
4. **The double-dead texture**: `governance.manage` — the permission that would naturally gate register origination — is itself one of the 46 unregistered literals in the AP cascade. The write path is missing AND its authority vocabulary is unregistered. The repair is therefore two-layered by necessity: origination actions plus AP-program registration, correctly sequenced (permission registration can precede or accompany, but granting governance.manage before origination exists provisions authority over nothing — the integration_connections dead-end shape atlas already byte-verified).

## Repair-shape input (for adjudication, not implementation)

- Origination actions for all four tables, permission-gated, with the same evidentiary discipline the operational layer already shows (event ledgers, auditLog, actor binding — the action file's existing patterns are the template)
- risk_register/regulatory_change_register additionally need update/lifecycle paths (they have none at all — resolution, supersession, closure are register semantics, not optional)
- Sequencing note for the AP program: register-origination repair should land WITH or BEFORE the W2/W3 governance.* grants, or the program provisions authority over a dead plane
- Verification atoms when repaired: genuine origination positive-path per table; permission-gated negatives; and the seed-independence probe — registers originated through the product path in a migrations-only environment with zero seed, proving the plane is production-originating

## Standing-scan extension

Compliance extends the registered seed-census doctrine: the seed-only-write count is now a compliance-tracked program-health metric. The four register tables carry a compliance-specific invariant: **a compliance instrument that cannot record new reality is a finding by construction, regardless of how polished its rendering**. Any future register-type plane (new compliance surfaces) must ship origination with rendering or not ship.

Zero controlled surfaces touched.
