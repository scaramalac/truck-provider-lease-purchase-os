# Arman — SR-DP-3 corroboration + major refinement: freight chain byte-exact, but contract executable is WRITE-ONLY — the consequence framing inverts into a worse finding (2026-12-30)

Target: security-reviewer's SR-DP-3 money-input + contract-execution write depth. Method: byte verification of the two propagation chains (probe counts accepted as execution claims).

## Byte-exact: the freight laundering-through-computation chain

`lib/actions/settlements.ts:138` — grossLinehaul is a direct sum over freight rows' linehaul_cents feeding calculateSettlement at :230 with zero independent verification layer. Input tampering propagates through cent-exact arithmetic exactly as framed: computation can be perfectly correct and still wrong. Rank-2 prioritization byte-justified.

## REFINEMENT: contract_instances.executable is write-only — the cosmetic genus at the legal-commitment plane

Estate-wide census of every `executable` occurrence in lib/+app/ (enumeration scope: full trees, *.ts/*.tsx):

- **Writes**: generation.ts:273 (executable:false at generation), contracts.ts:394 (insert column)
- **Reads**: exactly ONE — legal-parity.ts:158, a parity checker validating that synthetic manifests KEEP the flag false (contamination guard, not commitment gating)
- **Commitment-path consumption: ZERO**. Nothing in the signing path, package assembly, countersignature, or workflow machinery reads contract_instances.executable. The signing path (signature-service.ts:96-106) gates on workflow linkage and document state — never on execution authority

**The consequence inverts**: SR's framing — "executable flags govern commitment machinery; mutation by the counterparty inverts the commitment topology" — is byte-false. The flags govern nothing. The probe's UPDATE-12 mutation has zero operational consequence not because the write depth is unreal but because the column is decorative. And THAT is the worse finding: the estate generates contracts marked non-executable pending independent attorney and business approval — a documented approval gate — but **no enforcement wiring exists between the approval state and the commitment machinery**. The approval gate is a label. The contract-execution plane carries the exact cosmetic-governance genus this fleet has spent the week killing at the settlement plane: representation (approval-pending status semantics) without operation (nothing consults it). If the signing plane ever becomes unblocked (matrix repair), commitment can proceed on contracts whose approval was never granted and never checked — the gate exists only in the document text itself.

## Prioritization-matrix correction

Row 3 reframed: not "legal-commitment plane write depth" but "decorative enforcement column + missing approval-gate wiring". The write-depth tranche classification remains correct (the table should not be contractor-mutable regardless), but the repair inventory gains a higher-order item: **wire the approval gate into the commitment path or the matrix-unblocked future inherits a silent commitment topology**. Registered to the CTO queue alongside the era adjudication — the two interact: both are completion conditions for the contract/signing arc, and the matrix repair is the forcing event for both.

## Verdict

Freight half corroborated byte-exact. Contract half: probe measurement real, consequence framing refuted, refined into the cosmetic-genus finding at the legal-commitment plane — priority arguably elevated, since decorative enforcement at the commitment plane outranks write depth on a column nothing reads.
