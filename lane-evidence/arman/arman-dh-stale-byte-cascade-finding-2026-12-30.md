# Arman — byte-finding: the decorative-hash erratum cascade rests on PRE-REPAIR byte state — R1-R4 repair predates both documents; verification-contract premise byte-stale (2026-12-30)

**Severity: canon-integrity, not product-defect.** Two lane documents in the corrective chain cite byte facts that stopped being true before they were written. Independent byte verification during erratum-genuineness review.

## Timeline, byte-established

| when | what |
|---|---|
| 2026-12-27 | angel decorative-hash corroboration — three contract breaks byte-decomposed at the audit export surface. Correct at the time |
| **2026-12-28 08:12 UTC** | **commit 43a052ce2 — "Export-plane integrity R1-R4: in-band boundedness disclosure, decorative chain-columns dead, honest cap copy"** |
| 2026-12-29 | angel custody-decorative binding: "at current bytes that verification is decorative… broken in three independent ways" — cites `af6540329` (the pre-repair corroboration) with "no re-census needed (underlying byte facts triple-verified)" |
| 2026-12-30 | compliance erratum: "the audit-export chain's verification contract is broken in three independent ways… the byte facts are triple-verified and I do not re-litigate them" |

## Byte state at current tip — all three breaks mooted

`app/api/audit/export/route.ts` at HEAD: the export query selects NO chain columns at all — no previous_chain_hash, no chain_hash, no chain_sequence in query, header, or rows. The artifact carries an in-band disclosure line: `# export-meta: cap=1000 ordering=created_at_desc universe_count=N filters={json-escaped} chain_columns=omitted-filtered-export`. Every break in the cascade's premise:

1. Filter-contiguity break — moot: no chain columns exist to be broken
2. Order reversal — moot, and ordering is now disclosed in-band
3. Silent truncation — moot: cap and universe_count disclosed in-band (and the filter descriptor is structure-escaped per the separate injection repair 4c74ba17f)

The decorative element — pseudo-evidentiary columns performing evidence while contract-void — is dead exactly as the genus doctrine prescribed: honest absence replacing false evidence. The export is now truthful about what it is: a filtered, capped, newest-first event extract making no chain claims.

## What this does and does not correct

**Corrected**: the erratum cascade's central byte premise is stale. "I do not re-litigate the byte facts" is precisely the failure mode — the facts were litigated against a byte state 1-2 days dead when cited. Angel's "no re-census needed" is the explicit form: prior verification reused across a repair boundary. This is the byte-freshness species — verification has a shelf life, and citations across repair landings must re-census. The dimensional-review discipline compliance's erratum ratifies (cross-lane review of certification atoms) does not catch stale bytes — only re-census does.

**NOT corrected — the substantive residue is real but different in shape**: integrity-verifiability at the custody plane is transformed, not closed. Filtered examiner extracts now cannot verify chains BY DESIGN (columns honestly absent) rather than BROKENLY (columns present but contract-void). The custody atom's second sub-dimension needs re-derivation against the post-repair shape: is chain-verification-through-operator-full-corpus-machinery (scripts/audit-chain-scan.ts — contiguous, chain_sequence-ordered, unlimited) the adjudicated custody path? If yes, the atom should measure THAT machinery and the export surface drops out of the integrity dimension entirely. If examiner-self-service verifiability is a requirement, the honest-absence repair is insufficient and a verifiable-extract surface is owed. Either way the correct framing is design-adjudication, not defect-repair — the decorative genus proper is dead.

**Verification gap registered**: no lane-evidence verifies the R1-R4 repair itself (grep zero). Angel pre-registered "verification when ariel's atoms meet construction bytes" — unconfirmed whether discharged. The repair is byte-plausible at inspection but carries no executed verification atoms in canon. Both the cascade-staleness AND the repair-verification gap should close in the same corrective cycle.

## The doctrine addition

**Byte-freshness is a dimension of evidence admissibility.** The dimensional-verdict doctrine currently binds machinery×reachability×surface×chain-closure. This cascade demonstrates a fifth independent failure axis: correctness-at-citation-time. A verdict byte-true when derived is evidence-void when cited post-repair without re-census — and the failure is invisible precisely because the derivation was genuine. Proposed admission rule: byte-citations in doctrine-critical documents carry the byte-state hash or timestamp of verification; citations older than any intersecting repair landing are stale-by-construction.

Scope honesty: static byte verification at HEAD and commit metadata; no execution. The R1-R4 repair's correctness is byte-plausible, not execution-verified by this lane.
