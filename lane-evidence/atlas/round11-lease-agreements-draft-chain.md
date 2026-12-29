# ATLAS round-11 — lease-agreements plane census: draft creation chain + preparation staging

Date: 2026-12-29. Lane: atlas (healthy-minnow). Method: rendered-interface verification through Playwright, byte confirmation against lease_purchase_os_atlas. Probe transcript: scratch/atlas-census/lease-probe.log.

## Verdicts

1. **Draft creation positive — PASS byte-confirmed at four depths.** Owner (contracts.draft holder) through the rendered two-select form: redirect to `/lease-agreements/<id>/prepare` and byte state exactly `counsel_unresolved/draft/executable=false` with input_hash bound to the exact (contractor, program, config-version) triple. The honest-contract doctrine is structural: every synthetic draft enters the world typed `counsel_unresolved` and non-executable — execution is a state that must be earned through the lattice, never a default.
2. **49/49 legal template snapshot invariant — PASS byte-confirmed.** The action throws unless exactly 49 template snapshots are captured atomically with the draft; measured count exactly 49 in contract_template_version_snapshots. The snapshot-at-draft doctrine means later template edits can never retroactively alter what a contractor was offered — the draft carries its own frozen legal text universe.
3. **Contractor population exclusion at render depth — PASS.** The dropdown populates only active/prospect contractors (37 rows rendered, byte inventory 36 active + 1 prospect exact match) — terminated/suspended/completed/post_title_retention contractors are never offered at render depth, before enforcement depth. Cross-checked against byte inventory: exact correspondence, neither fabrication nor omission.
4. **Preparation staging at render depth — PASS.** The assemble-package affordance does not render until transaction input exists (measured absent on a fresh draft) — premature generation is never offered. The save form's ~100-field HTML5-required lattice blocks partial submission at client depth (POST never fired with one field filled) — layered consistently with the server-side validation taxonomy.
5. **Program catalog render — byte-verified.** Four program options render exactly matching byte-side program_options rows (Own trailer / Standard rental / Newer-model rental / Trailer-inclusive).

## Doctrine byte-read en route

The assemble error taxonomy (read in contracts.ts) is itself a census of the generation lattice: template hash mismatch detection, cross-document transaction consistency, related-party matrix verification, financing election verification, pre-signing material-field completeness, TP-LP-010 NOT USED control-text requirement, title-transfer and escrow-refund deadline requirements, input-locking after package generation. The generation pipeline treats legal-document assembly as a consistency-proof problem, not a mail-merge — consistent with the signing-plane blockage severity filed earlier: this estate structurally cannot generate executable contracts casually.

## Harness notes

- OTP monotonic regression species root-caused: verifyTotpStep uses ±1-window tolerance — a login can consume a step one window in the FUTURE; immediate re-login in the true current window then presents a regressed step and fails error=mfa, cascading into the 5/15min throttle (error=invalid). Corrective used: byte-reset mfa_enrollments.last_otp_step for synthetic principals between rapid-fire probe waves (harness hygiene, disclosed).
- Residual for a future wave: the full transaction-input positive chain (~100 fields, cross-referenced equipment/program operands) — the heaviest single form in the estate — plus assembly positive with hash verification. Parallel lanes (lifecycle-* principals) are visibly probing this plane; coordination recommended before duplicating the deep-fixture investment.

## Census program state

Planes censused to date: compliance/documents, settlements (complete lifecycle), ancillary revenue (final), performance + dispute chain (0280 verified), equipment, portal self-service, escrow-reserves (complete, this round), lease-agreements draft chain (this atom). 20+ surfaces. Zero conversion escapes in the money planes this entire round.
