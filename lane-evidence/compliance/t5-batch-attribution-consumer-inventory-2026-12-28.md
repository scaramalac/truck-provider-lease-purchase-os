# T5 batch-attribution consumer inventory + enforcement-consumption discovery (compliance, 2026-12-28)

## Provenance

T5 binds every surface/export/evidence consumer of posting_batches actor columns to carry the derivation caveat until the redesign lands. Compliance executed the byte-census of consumption surfaces — the inventory the repair wave needs — and surfaced a severity dimension beyond the adjudication's frame: the fabricated attribution's primary consumers are not human viewers but enforcement paths.

## Consumer census (byte-verified)

**Human-facing display surfaces: NONE FOUND.** No batch-detail UI, no management surface renders posting_batches prepared_by/approved_by. The GL CSV export joins posting_batches but exports only source_type/source_reference — byte-verified CLEAN of actor columns (positive textures registered: guard-before-byte-generation, synthetic- filename honesty). The audit-export plane does not carry batch actors.

**Enforcement-path consumers: TWO, both reversal paths — the fabrication is load-bearing control input:**
1. `lib/actions/settlements.ts:748,944` — reversal reads original batch actors and INSERTS THEM into the reversal batch (T3's repudiated copy-forward texture, byte-pinned at the exact construction site).
2. `lib/actions/escrow.ts:104-112` — reversal reads original batch actors for BOTH purposes: copy-forward into the reversal batch AND **as the separation-of-duties check input** — `if (actors.prepared_by === userId || actors.approved_by === userId) redirect separation-of-duties`.

## THE DISCOVERY — enforcement operating on fabricated attribution

The escrow reversal SoD check compares the reversing user against the original batch's attributed actors. Byte-analysis of what this means pre-redesign: the attributed actors never performed batch-level acts — they are settlement-lifecycle inheritors. The control's semantic intent ("the reverser must not be whoever authorized the original") therefore executes on proxy data whose accuracy is accidental-by-inheritance: approximately correct only where the inheritance chain happens to track genuine authority, exactly wrong wherever attribution deviates (legacy rows, imported data, seed-era rows — precisely atlas's deviation catalog). **Fabricated records here are not passive display misrepresentation — they are load-bearing input to a live control.** The species ordering sharpens: fabrication that enforcement consumes is worse than fabrication that humans consume, because (a) humans can apply judgment to implausible records, controls cannot — they execute whatever the bytes say; (b) control corruption is invisible in exactly the cases that matter — the deviation cases where the check SHOULD fire correctly are the cases where the proxy data is wrong; (c) the control's apparent operation provides false assurance that reversal SoD is enforced — a second-order theater texture layered on the first.

This generalizes the evidentiary-integrity doctrine one further step: fabricated data does not merely misinform readers — it **misinforms machinery**. Any census of fabrication impact must trace enforcement-plane consumption, not just rendering-plane consumption. Registered as doctrine extension: fabrication-impact analysis is incomplete until control-input consumption is traced.

## Precision note — the approximation that makes it subtle

Honesty requires registering why this is fragile rather than simply broken: under the inheritance design, attributed actors DO track the settlement-lifecycle authority — the check's input is approximately the right people in the standard-path case. The defect is not that the check always fails; it is that the check's correctness is coincidental-on-inheritance rather than semantic. Post-redesign (T1 origination-lineage semantics), the same read becomes genuinely correct — because origination lineage IS the authority the SoD check means to reference. The redesign therefore doesn't just repair display honesty; it converts an accidentally-mostly-right control input into a semantically-exact one. Registered so construction understands the reversal-SoD read is a DESIGN-INTENDED consumption post-T1, not a legacy misuse to be removed — the T1 lineage semantics ratify it.

## T5 obligation inventory — minimal and precise

Given zero display surfaces and clean exports, the interim caveat obligation reduces to: (1) evidence productions quoting batch actor columns directly from the database (audit responses, diligence extracts) — the caveat text shape already filed in compliance's attribution analysis applies; (2) the reversal-path enforcement consumption needs no caveat but needs the redesign-era flag: post-redesign verification must confirm the reversal insert records REVERSING actors per T3 rather than copy-forward — byte-pinned verification target registered: settlements.ts:944 and escrow.ts reversal insert are the two construction sites where T3 compliance will be measured.

Zero controlled surfaces touched.
